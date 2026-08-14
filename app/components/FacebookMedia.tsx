"use client";

import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { getPostImages, getVideoSource, type FacebookPost } from "../lib/facebook";
import { getHorizontalSwipeDirection } from "../lib/gesture";

type FacebookMediaProps = {
  post: FacebookPost;
  label: string;
  eager?: boolean;
};

export function FacebookMedia({ post, label, eager = false }: FacebookMediaProps) {
  const images = useMemo(() => getPostImages(post), [post]);
  const video = useMemo(() => getVideoSource(post), [post]);
  const [activeImage, setActiveImage] = useState(0);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [pointerActive, setPointerActive] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const gestureStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const didSwipeRef = useRef(false);
  const dragAnimationFrameRef = useRef(0);
  const pendingDragOffsetRef = useRef(0);

  useEffect(() => {
    const node = mediaRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), {
      rootMargin: "180px 0px",
      threshold: 0.05,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = videoRef.current;
    if (!media) return;
    if (visible) {
      void media.play().catch(() => undefined);
    } else {
      media.pause();
    }
  }, [visible]);

  useEffect(() => {
    if (video || images.length < 2 || !visible || hovered || focusWithin || pointerActive) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % images.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [focusWithin, hovered, images.length, pointerActive, video, visible]);

  useEffect(
    () => () => {
      if (dragAnimationFrameRef.current) window.cancelAnimationFrame(dragAnimationFrameRef.current);
    },
    [],
  );

  function showImage(index: number, announce = false) {
    if (images.length < 2) return;
    const normalizedIndex = (index + images.length) % images.length;
    setActiveImage(normalizedIndex);
    if (announce) setAnnouncement(`Mostrando imagen ${normalizedIndex + 1} de ${images.length}`);
  }

  function showPreviousImage(announce = false) {
    showImage(activeImage - 1, announce);
  }

  function showNextImage(announce = false) {
    showImage(activeImage + 1, announce);
  }

  function updateDragOffset(value: number) {
    pendingDragOffsetRef.current = value;
    if (dragAnimationFrameRef.current) return;
    dragAnimationFrameRef.current = window.requestAnimationFrame(() => {
      mediaRef.current?.style.setProperty("--media-drag-x", `${pendingDragOffsetRef.current}px`);
      dragAnimationFrameRef.current = 0;
    });
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (video || images.length < 2) return;
    gestureStartRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    didSwipeRef.current = false;
    setPointerActive(true);
    updateDragOffset(0);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = gestureStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaY) > Math.abs(deltaX) * 1.15) return;
    if (Math.abs(deltaX) > 8 && !event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    updateDragOffset(Math.max(-82, Math.min(82, deltaX)));
  }

  function endGesture(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const start = gestureStartRef.current;
    gestureStartRef.current = null;
    setPointerActive(false);
    updateDragOffset(0);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!start || cancelled) return;

    const direction = getHorizontalSwipeDirection(event.clientX - start.x, event.clientY - start.y);
    if (!direction) return;

    didSwipeRef.current = true;
    if (direction === "next") showNextImage(true);
    else showPreviousImage(true);
    window.setTimeout(() => {
      didSwipeRef.current = false;
    }, 0);
  }

  return (
    <div
      ref={mediaRef}
      className={`facebook-media${pointerActive ? " is-dragging" : ""}`}
      role="group"
      aria-label={`Galería: ${label}`}
      aria-roledescription="carrusel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusWithin(false);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => endGesture(event)}
      onPointerCancel={(event) => endGesture(event, true)}
      onPointerLeave={(event) => {
        const start = gestureStartRef.current;
        if (start?.pointerId === event.pointerId && !event.currentTarget.hasPointerCapture(event.pointerId)) {
          endGesture(event, true);
        }
      }}
      onClickCapture={(event) => {
        if (!didSwipeRef.current) return;
        event.preventDefault();
        event.stopPropagation();
      }}
      onDragStart={(event) => event.preventDefault()}
    >
      {video ? (
        <video
          ref={videoRef}
          src={video}
          poster={images[0]}
          muted
          autoPlay
          loop
          playsInline
          preload="metadata"
          aria-label={`Video: ${label}`}
        />
      ) : images.length ? (
        images.map((image, index) => (
          <img
            src={image}
            alt={index === activeImage ? `${label}, imagen ${index + 1} de ${images.length}` : ""}
            key={image}
            className={index === activeImage ? "active" : ""}
            loading={eager && index === 0 ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
          />
        ))
      ) : (
        <div className="post-media-empty">
          <ShieldCheck size={30} aria-hidden="true" />
          <strong>Ficha pública protegida</strong>
          <span>Medio pendiente de revisión</span>
        </div>
      )}

      {!video && images.length > 1 ? (
        <>
          <div className="media-swipe-hint" aria-hidden="true">
            <ChevronLeft size={14} />
            <span>Desliza</span>
            <ChevronRight size={14} />
          </div>
          <button
            type="button"
            className="carousel-arrow previous"
            onClick={() => showPreviousImage(true)}
            aria-label="Mostrar imagen anterior"
            title="Imagen anterior"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="carousel-arrow next"
            onClick={() => showNextImage(true)}
            aria-label="Mostrar imagen siguiente"
            title="Imagen siguiente"
          >
            <ChevronRight size={20} />
          </button>
          <div className="carousel-dots" aria-label="Imágenes de la publicación">
            {images.map((image, index) => (
              <button
                type="button"
                key={image}
                className={index === activeImage ? "active" : ""}
                onClick={() => showImage(index, true)}
                aria-label={`Mostrar imagen ${index + 1} de ${images.length}`}
                aria-pressed={index === activeImage}
              />
            ))}
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </span>
        </>
      ) : null}
    </div>
  );
}
