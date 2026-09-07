"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ImgHTMLAttributes } from "react";
import { easeOrientation, frameTime, idleOrientation, orientationFrame, pointerOrientation, type Orientation } from "./tracking";
import styles from "./m400-l3.module.css";

export const M400_L3_POSTER = "/assets/lab/m400-l3/m400-l3-2400.webp";
const neutralPoster = "/assets/lab/m400-l3/m400-l3-neutral.webp";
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
      srcSet="/assets/lab/m400-l3/m400-l3-960.webp 960w, /assets/lab/m400-l3/m400-l3-1600.webp 1600w, /assets/lab/m400-l3/m400-l3-2400.webp 2400w"
      sizes="100vw" width={2400} height={1350} className={`${imageProps.className ?? ""} ${styles.poster}`}
      alt="" aria-hidden="true" data-m400-l3-status="static-photo" />
  );
}

function DesktopVisual({ imageProps, active, manuallyPaused }: VisualProps) {
  const tabVisible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => false);
  const visualRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const orientation = useRef<Orientation>({ pitch: 0, yaw: 0 });
  const pointer = useRef<Orientation | null>(null);
  const elapsed = useRef(0);
  const displayedFrame = useRef(-1);
  const [inView, setInView] = useState(false);
  const [metadata, setMetadata] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [failed, setFailed] = useState(false);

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
      const bounds = hero.getBoundingClientRect();
      pointer.current = pointerOrientation((mouse.clientX - bounds.left) / bounds.width, (mouse.clientY - bounds.top) / bounds.height);
    };
    const leave = () => { pointer.current = null; };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    return () => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); pointer.current = null; };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video && active && inView && !failed && video.readyState === 0) video.load();
  }, [active, inView, failed]);

  // This video is an all-keyframe orientation atlas, always natively paused.
  // Entry holds affect only the carousel. Manual pause stops the tracking clock.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active || manuallyPaused || !inView || !tabVisible || failed || !metadata) return;
    let cancelled = false;
    let raf = 0;
    let last = 0;
    let pendingFrame = -1;
    let requestedFrame = -1;
    const commitFrame = () => {
      if (cancelled || video.seeking || requestedFrame < 0) return;
      displayedFrame.current = requestedFrame;
      visualRef.current?.setAttribute("data-m400-l3-frame", String(requestedFrame));
      setHasFrame(true);
    };
    video.addEventListener("seeked", commitFrame);
    const tick = (now: number) => {
      if (cancelled) return;
      const delta = last ? Math.min(now - last, 64) : 0;
      last = now;
      elapsed.current += delta;
      const target = pointer.current ?? idleOrientation(elapsed.current);
      orientation.current = easeOrientation(orientation.current, target, delta);
      pendingFrame = orientationFrame(orientation.current);
      // At most one seek in flight; the next tick uses the newest mouse target.
      if (!video.seeking && pendingFrame !== displayedFrame.current) {
        requestedFrame = pendingFrame;
        video.currentTime = frameTime(requestedFrame);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      video.removeEventListener("seeked", commitFrame);
      video.pause();
    };
  }, [active, manuallyPaused, inView, tabVisible, failed, metadata]);

  return (
    <div ref={visualRef} className={`${styles.visual} ${imageProps.className ?? ""}`} aria-hidden="true"
      data-m400-l3-status={failed ? "poster-fallback" : hasFrame ? "video-ready" : "poster-loading"}>
      <div ref={planeRef} className={styles.plane}>
        <img src={neutralPoster} width={1920} height={1080} alt="" className={styles.videoPoster} decoding="async" fetchPriority="high" draggable={false} />
        <video ref={videoRef} className={`${styles.video} ${hasFrame && !failed ? styles.ready : ""}`}
          width={288} height={304} muted playsInline preload="none" tabIndex={-1} disablePictureInPicture disableRemotePlayback
          onLoadedMetadata={() => { displayedFrame.current = -1; setMetadata(true); }}
          onError={(event) => { if (event.target === event.currentTarget) setFailed(true); }}>
          <source src="/assets/lab/m400-l3/m400-l3-tracking.mp4" type="video/mp4" />
          <source src="/assets/lab/m400-l3/m400-l3-tracking.webm" type="video/webm" onError={() => setFailed(true)} />
        </video>
      </div>
    </div>
  );
}
