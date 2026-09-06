import type { ImgHTMLAttributes } from "react";
import styles from "./m400-l3.module.css";

export const M400_L3_POSTER = "/assets/lab/m400-l3/m400-l3-2400.webp";

// Asset gate: retain the supplied photograph until licensed, verified models
// and their articulated render exist. Do not simulate gimbal motion in 2D.
export function M400L3HeroVisual({ imageProps }: { imageProps: ImgHTMLAttributes<HTMLImageElement> }) {
  return (
    <img
      {...imageProps}
      src={M400_L3_POSTER}
      srcSet="/assets/lab/m400-l3/m400-l3-960.webp 960w, /assets/lab/m400-l3/m400-l3-1600.webp 1600w, /assets/lab/m400-l3/m400-l3-2400.webp 2400w"
      sizes="100vw"
      width={2400}
      height={1350}
      className={`${imageProps.className ?? ""} ${styles.poster}`}
      alt=""
      aria-hidden="true"
      data-m400-l3-status="awaiting-licensed-models"
    />
  );
}
