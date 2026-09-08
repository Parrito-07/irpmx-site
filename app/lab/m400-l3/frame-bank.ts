import { trackingGrid } from "./tracking.ts";

type BlobRequest = { row: number; resolve: (blob: Blob) => void; reject: (error: unknown) => void };

/** Retain compressed rows; keep at most four decoded strips (~28 MiB). */
export class PoseFrameBank {
  private blobs = new Map<number, Promise<Blob>>();
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Map<number, Promise<void>>();
  private queue: BlobRequest[] = [];
  private controllers = new Set<AbortController>();
  private running = false;
  private disposed = false;
  private workers = 0;
  private protectedRows = new Set<number>();

  setRunning(value: boolean) {
    if (this.disposed) return;
    this.running = value;
    if (value) this.pump();
  }

  get(row: number) {
    const image = this.bitmaps.get(row);
    if (image) { this.bitmaps.delete(row); this.bitmaps.set(row, image); }
    return image;
  }

  get decodedRows() { return this.bitmaps.size; }

  private blob(row: number, urgent: boolean): Promise<Blob> {
    const existing = this.blobs.get(row);
    if (existing) {
      const index = this.queue.findIndex(item => item.row === row);
      if (urgent && index >= 0) this.queue.unshift(...this.queue.splice(index, 1));
      return existing;
    }
    const request = new Promise<Blob>((resolve, reject) => {
      const entry = { row, resolve, reject };
      if (urgent) this.queue.unshift(entry); else this.queue.push(entry);
    });
    this.blobs.set(row, request);
    this.pump();
    return request;
  }

  private pump() {
    while (this.running && !this.disposed && this.workers < 2 && this.queue.length) {
      const request = this.queue.shift()!;
      const controller = new AbortController();
      this.controllers.add(controller);
      this.workers++;
      void fetch(`/assets/lab/m400-l3/poses-v4/row-${String(request.row).padStart(2, "0")}.webp`, { signal: controller.signal, cache: "force-cache" })
        .then(response => { if (!response.ok) throw new Error("Pose image unavailable"); return response.blob(); })
        .then(request.resolve, error => { this.blobs.delete(request.row); request.reject(error); })
        .finally(() => { this.controllers.delete(controller); this.workers--; this.pump(); });
    }
  }

  async ensure(rows: number[]) {
    if (this.disposed) throw new DOMException("Disposed", "AbortError");
    this.protectedRows = new Set(rows);
    await Promise.all(rows.map(row => {
      if (this.bitmaps.has(row)) return;
      const pending = this.decoding.get(row);
      if (pending) return pending;
      const decode = this.blob(row, true).then(blob => createImageBitmap(blob)).then(image => {
        if (this.disposed) { image.close(); return; }
        if (image.width !== trackingGrid.columns * trackingGrid.tileWidth || image.height !== trackingGrid.tileHeight) {
          image.close(); throw new Error("Invalid pose dimensions");
        }
        this.bitmaps.set(row, image);
        while (this.bitmaps.size > 4) {
          const stale = [...this.bitmaps.keys()].find(key => !this.protectedRows.has(key));
          if (stale === undefined) break;
          this.bitmaps.get(stale)!.close(); this.bitmaps.delete(stale);
        }
      }).finally(() => this.decoding.delete(row));
      this.decoding.set(row, decode);
      return decode;
    }));
  }

  warmCompressedRows() {
    if (this.disposed) return;
    // Background fetches have lower priority than a missing pointer target.
    for (let row = 0; row < trackingGrid.rows; row++) void this.blob(row, false).catch(() => {});
  }

  dispose() {
    this.disposed = true;
    for (const controller of this.controllers) controller.abort();
    for (const request of this.queue) request.reject(new DOMException("Disposed", "AbortError"));
    this.queue = [];
    for (const bitmap of this.bitmaps.values()) bitmap.close();
    this.bitmaps.clear(); this.blobs.clear();
  }
}
