"use client";

import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Pause, Play } from "lucide-react";
import { Fragment, useEffect, useMemo, useReducer, useRef, useState, type ImgHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { images, services } from "../data";
import { getHorizontalSwipeDirection } from "../lib/gesture";
import { heroPlaybackReducer, initialHeroPlayback } from "../lib/hero-playback";

const phrases = ["Diseñado con precisión", "Construido con excelencia"] as const;
const orbitTitles: Record<string, string> = {
  topografia: "Topografía",
  ingenieria: "Estructuras",
  arquitectura: "Arquitectura",
  hidrologia: "Hidrología",
};

export type HeroServiceVisualProps = {
  serviceId: string;
  imageProps: ImgHTMLAttributes<HTMLImageElement>;
  active: boolean;
  manuallyPaused: boolean;
};

type HomeHeroProps = {
  pauseOnEntryIndex?: number | null;
  imageOverrides?: Readonly<Record<string, string>>;
  renderServiceVisual?: (props: HeroServiceVisualProps) => ReactNode;
};

export function HomeHero({ pauseOnEntryIndex = null, imageOverrides, renderServiceVisual }: HomeHeroProps = {}) {
  const [playback, dispatch] = useReducer(heroPlaybackReducer, initialHeroPlayback);
  // A media-policy change re-arms the entry hold without remounting the carousel
  // or losing its current slide/manual pause. The default home has no policy.
  if (playback.pauseOnEntryIndex !== pauseOnEntryIndex) {
    dispatch({ type: "policy", index: pauseOnEntryIndex });
  }
  const { activeIndex, previousIndex, manuallyPaused, entryHeld } = playback;
  const paused = manuallyPaused || entryHeld;
  const [pointerActive, setPointerActive] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const heroRef = useRef<HTMLElement | null>(null);
  const gestureStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const didSwipeRef = useRef(false);
  const dragAnimationFrameRef = useRef(0);
  const pendingDragOffsetRef = useRef(0);

  useEffect(() => {
    if (
      paused ||
      pointerActive ||
      hovered ||
      focusWithin ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setTimeout(() => {
      dispatch({ type: "select", index: activeIndex + 1, count: services.length });
    }, 4800);
    return () => window.clearTimeout(timer);
  }, [activeIndex, focusWithin, hovered, paused, pointerActive]);

  useEffect(() => {
    if (previousIndex === null) return;
    const timer = window.setTimeout(() => dispatch({ type: "clear-previous" }), 960);
    return () => window.clearTimeout(timer);
  }, [activeIndex, previousIndex]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const index of [(activeIndex + 1) % services.length, (activeIndex - 1 + services.length) % services.length]) {
        const preload = new Image();
        preload.decoding = "async";
        preload.src = imageOverrides?.[services[index].id] ?? services[index].image;
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [activeIndex, imageOverrides]);

  useEffect(
    () => () => {
      if (dragAnimationFrameRef.current) window.cancelAnimationFrame(dragAnimationFrameRef.current);
    },
    [],
  );

  const activeService = services[activeIndex];
  const visibleImageIndexes = useMemo(
    () => (previousIndex === null || previousIndex === activeIndex ? [activeIndex] : [activeIndex, previousIndex]),
    [activeIndex, previousIndex],
  );

  function showService(index: number, announce = false) {
    const normalizedIndex = (index + services.length) % services.length;
    dispatch({ type: "select", index: normalizedIndex, count: services.length });
    if (announce) setAnnouncement(`Mostrando ${services[normalizedIndex].title}`);
  }

  function showPreviousService(announce = false) {
    showService(activeIndex - 1, announce);
  }

  function showNextService(announce = false) {
    showService(activeIndex + 1, announce);
  }

  function updateDragOffset(value: number) {
    pendingDragOffsetRef.current = value;
    if (dragAnimationFrameRef.current) return;
    dragAnimationFrameRef.current = window.requestAnimationFrame(() => {
      heroRef.current?.style.setProperty("--hero-drag-x", `${pendingDragOffsetRef.current}px`);
      dragAnimationFrameRef.current = 0;
    });
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    gestureStartRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    didSwipeRef.current = false;
    setPointerActive(true);
    updateDragOffset(0);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const start = gestureStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaY) > Math.abs(deltaX) * 1.15) return;
    if (Math.abs(deltaX) > 8 && !event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    updateDragOffset(Math.max(-96, Math.min(96, deltaX)));
  }

  function endGesture(event: PointerEvent<HTMLElement>, cancelled = false) {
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
    if (direction === "next") showNextService(true);
    else showPreviousService(true);
    window.setTimeout(() => {
      didSwipeRef.current = false;
    }, 0);
  }

  return (
    <>
      <section
        ref={heroRef}
        className={`home-hero${pointerActive ? " is-dragging" : ""}`}
        aria-label="IRP Ingeniería y Proyectos"
        aria-roledescription="carrusel"
        aria-describedby="home-hero-swipe-instructions"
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
          if (
            start?.pointerId === event.pointerId &&
            !event.currentTarget.hasPointerCapture(event.pointerId)
          ) {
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
        <span id="home-hero-swipe-instructions" className="sr-only">
          En una pantalla táctil, desliza horizontalmente para cambiar la imagen.
        </span>
        <div className="home-hero-images" aria-hidden="true">
          {visibleImageIndexes.map((index) => {
            const service = services[index];
            const imageProps: ImgHTMLAttributes<HTMLImageElement> = {
              src: imageOverrides?.[service.id] ?? service.image,
              alt: "",
              className: index === activeIndex ? "active" : "leaving",
              fetchPriority: index === 0 ? "high" : "auto",
              loading: index === activeIndex ? "eager" : "lazy",
              decoding: "async",
              draggable: false,
            };
            return (
              <Fragment key={service.id}>
                {renderServiceVisual?.({ serviceId: service.id, imageProps, active: index === activeIndex, manuallyPaused })
                  ?? <img {...imageProps} alt="" />}
              </Fragment>
            );
          })}
        </div>
        <div className="home-hero-shade" aria-hidden="true" />

        <div className="container home-hero-inner">
          <div className="home-hero-copy">
            <span className="hero-kicker">Ingeniería de precisión · México</span>
            <h1 className="sr-only">Topografía LiDAR e ingeniería para decisiones de proyecto.</h1>
            <div className="home-hero-logo-source" data-home-logo-source aria-hidden="true">
              <img
                className="home-hero-logo-static"
                src={images.whiteLogo}
                alt=""
                draggable={false}
              />
            </div>
            <p className="hero-phrase" key={`${activeIndex}-phrase`}>
              {phrases[activeIndex % phrases.length]}
            </p>
            <div className="hero-discipline">
              <img src={activeService.iconWhite} alt="" aria-hidden="true" />
              <h2>{activeService.title}</h2>
            </div>
            <p className="hero-summary">
              Topografía con LiDAR y GNSS, ingeniería estructural, arquitectura e hidrología para decisiones técnicas
              claras.
            </p>
            <p className="hero-location">
              <MapPin size={17} /> Puerto Vallarta · Proyectos en México
            </p>
            <div className="action-row">
              <a className="primary-action" href="/contacto">
                Solicitar cotización <ArrowRight size={18} />
              </a>
              <a className="hero-outline-action" href="/proyectos">
                Ver proyectos
              </a>
            </div>
          </div>

          <nav className="hero-service-orbit" aria-label="Áreas de especialidad">
            {services.map((service, index) => (
              <a
                href={`/servicios#${service.id}`}
                key={service.id}
                className={`hero-service-link service-position-${index + 1}${index === activeIndex ? " active" : ""}`}
                onMouseEnter={() => showService(index)}
                onFocus={() => showService(index, true)}
                aria-current={index === activeIndex ? "true" : undefined}
                aria-label={service.title}
              >
                <img src={service.iconWhite} alt="" aria-hidden="true" />
                <span>{orbitTitles[service.id] ?? service.title}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="container hero-gallery-controls" role="group" aria-label="Controles del carrusel">
          <div className="hero-swipe-hint" aria-hidden="true">
            <ChevronLeft size={15} />
            <span>Desliza para cambiar</span>
            <ChevronRight size={15} />
          </div>
          <button
            type="button"
            className="hero-gallery-button hero-gallery-previous"
            onClick={() => showPreviousService(true)}
            aria-label="Imagen anterior"
          >
            <ChevronLeft size={19} />
          </button>
          <div className="hero-progress">
            {services.map((service, index) => (
              <button
                type="button"
                key={service.id}
                className={index === activeIndex ? "active" : ""}
                onClick={() => showService(index, true)}
                aria-label={`Mostrar ${service.title}`}
                aria-pressed={index === activeIndex}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero-gallery-button"
            onClick={() => dispatch({ type: "toggle" })}
            aria-label={paused ? "Reanudar cambio automático" : "Pausar cambio automático"}
            aria-pressed={paused}
          >
            {paused ? <Play size={17} style={{ pointerEvents: "none" }} /> : <Pause size={17} style={{ pointerEvents: "none" }} />}
          </button>
          <button
            type="button"
            className="hero-gallery-button hero-gallery-next"
            onClick={() => showNextService(true)}
            aria-label="Imagen siguiente"
          >
            <ChevronRight size={19} />
          </button>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </span>
        </div>
      </section>
    </>
  );
}
