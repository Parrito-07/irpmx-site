"use client";

import { useEffect, useRef } from "react";
import { images } from "../data";

function clamp(value: number, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

function smoothstep(value: number) {
  return value * value * (3 - 2 * value);
}

export function HomeLogoMorph() {
  const morphRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const morph = morphRef.current;
    const source = document.querySelector<HTMLElement>("[data-home-logo-source]");
    const target = document.querySelector<HTMLImageElement>("[data-home-logo-target]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!morph || !source || !target || reduceMotion.matches) return;

    const root = document.documentElement;
    let animationFrame = 0;
    let lastRawProgress = -1;
    let geometry:
      | {
          sourcePageTop: number;
          sourcePageLeft: number;
          targetTop: number;
          targetLeft: number;
          targetScale: number;
          finishDistance: number;
        }
      | undefined;

    const measure = () => {
      const sourceRect = source.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      if (!sourceRect.width || !targetRect.width) return;

      const sourceRatio = sourceRect.width / sourceRect.height;
      const logoRatio = target.naturalWidth && target.naturalHeight
        ? target.naturalWidth / target.naturalHeight
        : sourceRatio;
      const targetBoxRatio = targetRect.width / targetRect.height;
      const targetContentHeight = targetBoxRatio > logoRatio ? targetRect.height : targetRect.width / logoRatio;
      const targetContentWidth = targetBoxRatio > logoRatio ? targetRect.height * logoRatio : targetRect.width;
      const targetContentTop = targetRect.top + (targetRect.height - targetContentHeight) / 2;
      const targetContentLeft = targetRect.left + (targetRect.width - targetContentWidth) / 2;

      const sourcePageTop = sourceRect.top + window.scrollY;
      geometry = {
        sourcePageTop,
        sourcePageLeft: sourceRect.left + window.scrollX,
        targetTop: targetContentTop,
        targetLeft: targetContentLeft,
        targetScale: targetContentWidth / sourceRect.width,
        finishDistance: Math.max(180, sourcePageTop - targetContentTop + sourceRect.height * 0.42),
      };
      morph.style.width = `${sourceRect.width}px`;
      morph.style.height = `${sourceRect.height}px`;
    };

    const update = () => {
      animationFrame = 0;
      if (!geometry) measure();
      if (!geometry) return;

      const rawProgress = clamp(window.scrollY / geometry.finishDistance);
      if (rawProgress === lastRawProgress && (rawProgress === 0 || rawProgress === 1)) return;
      lastRawProgress = rawProgress;
      const progress = smoothstep(rawProgress);
      const sourceViewportTop = geometry.sourcePageTop - window.scrollY;
      const sourceViewportLeft = geometry.sourcePageLeft - window.scrollX;
      const translateX = sourceViewportLeft + (geometry.targetLeft - sourceViewportLeft) * progress;
      const translateY = sourceViewportTop + (geometry.targetTop - sourceViewportTop) * progress;
      const scale = 1 + (geometry.targetScale - 1) * progress;
      const colorProgress = clamp((progress - 0.48) / 0.34);
      const targetFade = clamp((progress - 0.86) / 0.14);

      morph.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
      morph.style.opacity = String(1 - targetFade);
      morph.style.setProperty("--home-logo-color-progress", String(colorProgress));
      target.style.opacity = String(targetFade);
    };

    const scheduleUpdate = () => {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(update);
    };

    const handleResize = () => {
      geometry = undefined;
      lastRawProgress = -1;
      scheduleUpdate();
    };

    measure();
    update();
    root.classList.add("home-logo-morph-ready");
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", handleResize);
      root.classList.remove("home-logo-morph-ready");
      morph.style.removeProperty("--home-logo-color-progress");
      target.style.removeProperty("opacity");
    };
  }, []);

  return (
    <div ref={morphRef} className="home-logo-morph" aria-hidden="true">
      <img className="home-logo-morph-white" src={images.whiteLogo} alt="" draggable={false} />
      <img className="home-logo-morph-color" src={images.logo} alt="" draggable={false} />
    </div>
  );
}
