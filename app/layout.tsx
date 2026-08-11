import type { Metadata } from "next";
import "@fontsource-variable/lora";
import "./globals.css";
import { SITE_INDEXABLE, SITE_URL } from "./site-config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "IRP - Topografía, Ingeniería Estructural y Proyectos Arquitectónicos",
    template: "%s | IRP",
  },
  description:
    "Servicios profesionales de topografía LiDAR, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos en México.",
  applicationName: "IRP",
  keywords: [
    "topografía",
    "LiDAR",
    "ingeniería estructural",
    "arquitectura",
    "hidrología",
    "Puerto Vallarta",
    "México",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: SITE_INDEXABLE,
    follow: SITE_INDEXABLE,
  },
  icons: {
    icon: "/assets/irp-brand/logos/favicon.ico",
    apple: "/assets/irp-brand/logos/logo-color.png",
  },
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "IRP",
    title: "IRP - Topografía, Ingeniería Estructural y Proyectos Arquitectónicos",
    description:
      "Topografía LiDAR, ingeniería estructural, arquitectura e hidrología para proyectos en México.",
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IRP Ingeniería y Proyectos" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "IRP - Ingeniería y Proyectos",
    description: "Topografía, ingeniería estructural, arquitectura e hidrología en México.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
