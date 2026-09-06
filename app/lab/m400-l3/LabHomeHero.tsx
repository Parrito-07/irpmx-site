"use client";

import { useSyncExternalStore } from "react";
import { HomeHero, type HeroServiceVisualProps } from "../../components/HomeHero";
import { M400L3HeroVisual, M400_L3_POSTER } from "./M400L3HeroVisual";

const desktopQuery = "(min-width: 981px) and (hover: hover) and (pointer: fine)";
const imageOverrides = { topografia: M400_L3_POSTER };

function subscribeDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getDesktopSnapshot() {
  return window.matchMedia(desktopQuery).matches;
}

function getServerSnapshot() {
  return false;
}

function renderServiceVisual({ serviceId, imageProps }: HeroServiceVisualProps) {
  return serviceId === "topografia" ? <M400L3HeroVisual imageProps={imageProps} /> : undefined;
}

export function LabHomeHero() {
  const desktop = useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, getServerSnapshot);

  return (
    <HomeHero
      pauseOnEntryIndex={desktop ? 0 : null}
      imageOverrides={imageOverrides}
      renderServiceVisual={renderServiceVisual}
    />
  );
}
