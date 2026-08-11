"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { getPostImages, getVideoSource, type FacebookPost } from "../lib/facebook";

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
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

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
    if (video || images.length < 2 || !visible || hovered) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % images.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [hovered, images.length, video, visible]);

  function showPreviousImage() {
    if (images.length > 1) setActiveImage((current) => (current - 1 + images.length) % images.length);
  }

  function showNextImage() {
    if (images.length > 1) setActiveImage((current) => (current + 1) % images.length);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (video || images.length < 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    touchStartRef.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (video || images.length < 2 || !touchStartRef.current) return;
    const deltaX = event.clientX - touchStartRef.current.x;
    const deltaY = event.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
    if (deltaX < 0) showNextImage();
    else showPreviousImage();
  }

  return (
    <div
      ref={mediaRef}
      className="facebook-media"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        touchStartRef.current = null;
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
        <div className="post-media-empty">IRP</div>
      )}

      {!video && images.length > 1 ? (
        <>
          <button
            type="button"
            className="carousel-arrow previous"
            onClick={showPreviousImage}
            aria-label="Mostrar imagen anterior"
            title="Imagen anterior"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="carousel-arrow next"
            onClick={showNextImage}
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
                onClick={() => setActiveImage(index)}
                aria-label={`Mostrar imagen ${index + 1} de ${images.length}`}
                aria-pressed={index === activeImage}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
