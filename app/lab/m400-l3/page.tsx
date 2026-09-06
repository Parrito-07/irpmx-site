import type { Metadata } from "next";
import { HomePage } from "../../components/HomePage";
import { createPageMetadata } from "../../metadata";
import { LabHomeHero } from "./LabHomeHero";

export const metadata: Metadata = {
  ...createPageMetadata({
    title: "Laboratorio M400 + L3",
    description: "Topografía LiDAR, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos con base en Puerto Vallarta.",
    path: "/lab/m400-l3",
  }),
  robots: { index: false, follow: false },
};

export default function M400L3LabPage() {
  return <HomePage hero={<LabHomeHero />} />;
}
