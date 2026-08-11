import type { Metadata } from "next";
import "@fontsource-variable/lora";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "IRP - Topografía, Ingeniería Estructural y Proyectos Arquitectónicos",
    template: "%s | IRP",
  },
  description:
    "Servicios profesionales de topografía LiDAR, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos en México.",
  icons: {
    icon: "/assets/irp/assets-logo_transparent_background.png",
    apple: "/assets/irp/assets-logo_transparent_background.png",
  },
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "IRP",
    title: "IRP - Topografía, Ingeniería Estructural y Proyectos Arquitectónicos",
    description:
      "Topografía LiDAR, ingeniería estructural, arquitectura e hidrología para proyectos en México.",
    images: ["/assets/irp/assets-logo_transparent_background.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
