"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ImgHTMLAttributes } from "react";
import { alignmentGrid, dampOrientation, restOrientation, orientationSamples, pointerOrientation, trackingGrid, type Orientation } from "./tracking";
import { PoseFrameBank } from "./frame-bank";
import { PoseRenderer, type AlignedPoseRow } from "./pose-renderer";
import styles from "./m400-l3.module.css";

export const M400_L3_POSTER = "/assets/home/m400-l3/m400-l3-2400.webp";
const neutralPoster = "/assets/home/m400-l3/m400-l3-neutral.webp";
const reducedQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(reducedQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

type VisualProps = {
  imageProps: ImgHTMLAttributes<HTMLImageElement>;
  active: boolean;
  manuallyPaused: boolean;
  desktop: boolean;
};

export function M400L3HeroVisual(props: VisualProps) {
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedQuery).matches, () => true);
  if (props.desktop && !reducedMotion) return <DesktopVisual {...props} />;
  const { imageProps } = props;
  return (
    <img {...imageProps} src={M400_L3_POSTER}
      srcSet="/assets/home/m400-l3/m400-l3-960.webp 960w, /assets/home/m400-l3/m400-l3-1600.webp 1600w, /assets/home/m400-l3/m400-l3-2400.webp 2400w"
      sizes="100vw" width={2400} height={1350} className={`${imageProps.className ?? ""} ${styles.poster}`}
      alt="" aria-hidden="true" data-m400-l3-status="static-photo" />
  );
}

function DesktopVisual({ imageProps, active, manuallyPaused }: VisualProps) {
  const tabVisible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => false);
  const visualRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bankRef = useRef<PoseFrameBank | null>(null);
  const rendererRef = useRef<PoseRenderer | null>(null);
  const orientation = useRef<Orientation>(restOrientation);
  const velocity = useRef<Orientation>({ pitch: 0, yaw: 0 });
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [inView, setInView] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const bank = new PoseFrameBank(true);
    bankRef.current = bank;
    const canvas = canvasRef.current;
    const lost = (event: Event) => { event.preventDefault(); setFailed(true); };
    canvas?.addEventListener("webglcontextlost", lost);
    return () => {
      bank.dispose(); bankRef.current = null;
      rendererRef.current?.dispose(); rendererRef.current = null;
      canvas?.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  useEffect(() => {
    const visual = visualRef.current;
    const plane = planeRef.current;
    if (!visual || !plane) return;
    // One shared 16:9 plane preserves object-fit:cover and the original hero zoom.
    const size = () => {
      const width = Math.max(visual.clientWidth, visual.clientHeight * 16 / 9);
      plane.style.width = width + "px";
      plane.style.height = width * 9 / 16 + "px";
    };
    size();
    const resize = new ResizeObserver(size);
    resize.observe(visual);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.01 });
    observer.observe(visual);
    return () => { resize.disconnect(); observer.disconnect(); };
  }, []);

  useEffect(() => {
    const hero = visualRef.current?.closest(".home-hero");
    if (!hero) return;
    const move = (event: Event) => {
      const mouse = event as PointerEvent;
      if (mouse.pointerType !== "mouse") return;
      pointer.current = { x: mouse.clientX, y: mouse.clientY };
    };
    const leave = () => { pointer.current = null; };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    return () => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); pointer.current = null; };
  }, []);

  // Align adjacent Blender poses before mixing, so slow movement keeps sharp edges.
  // Entry holds affect only the carousel. Manual pause stops the tracking clock.
  useEffect(() => {
    const canvas = canvasRef.current;
    const bank = bankRef.current;
    const hero = visualRef.current?.closest(".home-hero");
    const planeElement = planeRef.current;
    if (!canvas || !bank || !hero || !planeElement || !active || manuallyPaused || !inView || !tabVisible || failed) return;
    let cancelled = false;
    let raf = 0;
    let last = 0;
    let waiting = "";
    let drawn = false;
    let warmed = false;
    let drawCount = 0;
    const request = (rows: number[]) => {
      const key = rows.join(",");
      if (waiting === key) return;
      waiting = key;
      void bank.ensure(rows).catch(() => { if (!cancelled) setFailed(true); }).finally(() => { if (waiting === key) waiting = ""; });
    };
    request([...new Set(orientationSamples(orientation.current).map(sample => sample.row))]);
    bank.setRunning(true);
    const tick = (now: number) => {
      if (cancelled) return;
      const delta = last ? Math.min(now - last, 64) : 0;
      last = now;
      let target = restOrientation;
      if (pointer.current) {
        // Reproject even with a stationary mouse while the original hero zooms.
        const bounds = hero.getBoundingClientRect(), plane = planeElement.getBoundingClientRect();
        const top = Math.max(bounds.top, document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0);
        const bottom = Math.min(bounds.bottom, window.innerHeight);
        const { x, y } = pointer.current;
        const heroY = (y - top) / Math.max(1, bottom - top);
        target = pointerOrientation((x - plane.left) / plane.width, (y - plane.top) / plane.height, (heroY - .90) / .095);
      }
      const motion = dampOrientation({ pose: orientation.current, velocity: velocity.current }, target, delta);
      const candidate = drawn ? motion.pose : orientation.current;
      const samples = orientationSamples(candidate);
      const rows = [...new Set(samples.map(sample => sample.row))];
      const decoded = new Map<number, AlignedPoseRow>();
      for (const row of rows) { const pair = bank.getAligned(row); if (pair) decoded.set(row, pair); }
      if (decoded.size === rows.length) {
        try {
          rendererRef.current ??= new PoseRenderer(canvas, alignmentGrid.scale);
          rendererRef.current.draw(candidate, samples, decoded);
        } catch {
          setFailed(true); bank.setRunning(false); return;
        }
        orientation.current = candidate;
        if (drawn) velocity.current = motion.velocity;
        if (!drawn) { setHasFrame(true); drawn = true; }
        const visual = visualRef.current;
        if (visual) {
          visual.dataset.m400L3Pitch = candidate.pitch.toFixed(4);
          visual.dataset.m400L3Yaw = candidate.yaw.toFixed(4);
          visual.dataset.m400L3Draws = String(++drawCount);
          visual.dataset.m400L3DecodedRows = String(bank.decodedRows);
          visual.dataset.m400L3TargetPitch = target.pitch.toFixed(4);
          visual.dataset.m400L3TargetYaw = target.yaw.toFixed(4);
        }
        if (!warmed) { bank.warmCompressedRows(); warmed = true; }
      } else {
        // Hold the last visible pose until the next rows are decoded.
        request(rows);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      bank.setRunning(false);
    };
  }, [active, manuallyPaused, inView, tabVisible, failed]);

  return (
    <div ref={visualRef} className={`${styles.visual} ${imageProps.className ?? ""}`} aria-hidden="true"
      data-m400-l3-status={failed ? "poster-fallback" : hasFrame ? "canvas-ready" : "poster-loading"}>
      <div ref={planeRef} className={styles.plane}>
        <img src={neutralPoster} width={1920} height={1080} alt="" className={styles.videoPoster} decoding="async" fetchPriority="high" draggable={false} />
        <canvas ref={canvasRef} className={`${styles.canvas} ${hasFrame && !failed ? styles.ready : ""}`}
          width={trackingGrid.tileWidth} height={trackingGrid.tileHeight} />
      </div>
    </div>
  );
}
