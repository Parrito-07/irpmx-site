import { alignmentGrid, trackingGrid } from "./tracking.ts";
import type { AlignedPoseRow } from "./pose-renderer.ts";

type BlobRequest = { row: number; flow: boolean; resolve: (blob: Blob) => void; reject: (error: unknown) => void };
type CachedRow = { image: ImageBitmap; flow?: ImageBitmap };

/** Retain compressed rows; four color/field pairs use at most ~30 MiB. */
export class PoseFrameBank {
  private blobs = new Map<string, Promise<Blob>>();
  private bitmaps = new Map<number, CachedRow>();
  private decoding = new Map<number, Promise<void>>();
  private queue: BlobRequest[] = [];
  private controllers = new Set<AbortController>();
  private running = false;
  private disposed = false;
  private workers = 0;
  private protectedRows = new Set<number>();
  private aligned: boolean;

  constructor(aligned = false) { this.aligned = aligned; }

  setRunning(value: boolean) {
    if (this.disposed) return;
    this.running = value;
    if (value) this.pump();
  }

  get(row: number) {
    const entry = this.bitmaps.get(row);
    if (entry) { this.bitmaps.delete(row); this.bitmaps.set(row, entry); }
    return entry?.image;
  }

  getAligned(row: number): AlignedPoseRow | undefined {
    const entry = this.bitmaps.get(row);
    if (!entry?.flow) return;
    this.bitmaps.delete(row); this.bitmaps.set(row, entry);
    return entry as AlignedPoseRow;
  }

  get decodedRows() { return this.bitmaps.size; }

  private blob(row: number, urgent: boolean, flow = false): Promise<Blob> {
    const key = `${row}:${flow}`;
    const existing = this.blobs.get(key);
    if (existing) {
      const index = this.queue.findIndex(item => item.row === row && item.flow === flow);
      if (urgent && index >= 0) this.queue.unshift(...this.queue.splice(index, 1));
      return existing;
    }
    const request = new Promise<Blob>((resolve, reject) => {
      const entry = { row, flow, resolve, reject };
      if (urgent) this.queue.unshift(entry); else this.queue.push(entry);
    });
    this.blobs.set(key, request);
    this.pump();
    return request;
  }

  private pump() {
    while (this.running && !this.disposed && this.workers < 2 && this.queue.length) {
      const request = this.queue.shift()!;
      const controller = new AbortController();
      this.controllers.add(controller);
      this.workers++;
      const folder = request.flow ? "alignment-v5" : "poses-v4";
      void fetch(`/assets/home/m400-l3/${folder}/row-${String(request.row).padStart(2, "0")}.webp`, { signal: controller.signal, cache: "force-cache" })
        .then(response => { if (!response.ok) throw new Error("Pose image unavailable"); return response.blob(); })
        .then(request.resolve, error => { this.blobs.delete(`${request.row}:${request.flow}`); request.reject(error); })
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
      const sources = [this.blob(row, true).then(blob => createImageBitmap(blob))];
      if (this.aligned) sources.push(this.blob(row, true, true).then(blob => createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" })));
      const decode = Promise.allSettled(sources).then(results => {
        const images = results.flatMap(result => result.status === "fulfilled" ? [result.value] : []);
        const rejected = results.find(result => result.status === "rejected");
        if (this.disposed || rejected) {
          images.forEach(image => image.close());
          if (rejected) throw rejected.reason;
          return;
        }
        const [image, flow] = images;
        if (image.width !== trackingGrid.columns * trackingGrid.tileWidth || image.height !== trackingGrid.tileHeight
          || (flow && (flow.width !== trackingGrid.columns * alignmentGrid.tileWidth || flow.height !== alignmentGrid.tileHeight))) {
          images.forEach(bitmap => bitmap.close()); throw new Error("Invalid pose dimensions");
        }
        this.bitmaps.set(row, { image, flow });
        while (this.bitmaps.size > 4) {
          const stale = [...this.bitmaps.keys()].find(key => !this.protectedRows.has(key));
          if (stale === undefined) break;
          const entry = this.bitmaps.get(stale)!;
          entry.image.close(); entry.flow?.close(); this.bitmaps.delete(stale);
        }
      }).finally(() => this.decoding.delete(row));
      this.decoding.set(row, decode);
      return decode;
    }));
  }

  warmCompressedRows() {
    if (this.disposed) return;
    // Background fetches have lower priority than a missing pointer target.
    for (let row = 0; row < trackingGrid.rows; row++) {
      void this.blob(row, false).catch(() => {});
      if (this.aligned) void this.blob(row, false, true).catch(() => {});
    }
  }

  dispose() {
    this.disposed = true;
    for (const controller of this.controllers) controller.abort();
    for (const request of this.queue) request.reject(new DOMException("Disposed", "AbortError"));
    this.queue = [];
    for (const entry of this.bitmaps.values()) { entry.image.close(); entry.flow?.close(); }
    this.bitmaps.clear(); this.blobs.clear();
  }
}
