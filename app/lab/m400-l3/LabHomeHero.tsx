"use client";

import { useSyncExternalStore } from "react";
import { HomeHero, type HeroServiceVisualProps } from "../../components/HomeHero";
import { M400L3HeroVisual, M400_L3_POSTER } from "./M400L3HeroVisual";
import styles from "./m400-l3.module.css";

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

export function LabHomeHero() {
  const desktop = useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, getServerSnapshot);

  function renderServiceVisual({ serviceId, imageProps, active, manuallyPaused }: HeroServiceVisualProps) {
    return serviceId === "topografia"
      ? <M400L3HeroVisual imageProps={imageProps} active={active} manuallyPaused={manuallyPaused} desktop={desktop} />
      : undefined;
  }

  return (
    <div className={styles.labHero}>
      <HomeHero
        pauseOnEntryIndex={desktop ? 0 : null}
        imageOverrides={imageOverrides}
        renderServiceVisual={renderServiceVisual}
      />
    </div>
  );
}
