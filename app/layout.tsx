import type { Metadata } from "next";
import "@fontsource-variable/lora";
import "./globals.css";
import { SITE_INDEXABLE, SITE_URL } from "./site-config";

const professionalServiceJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE_URL}/#organization`,
  name: "IRP Ingeniería y Proyectos",
  url: SITE_URL,
  logo: `${SITE_URL}/assets/irp-brand/logos/logo-color.png`,
  image: `${SITE_URL}/og.png`,
  telephone: "+523112435500",
  email: "contacto@irpmx.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Puerto Vallarta",
    addressRegion: "Jalisco",
    addressCountry: "MX",
  },
  areaServed: {
    "@type": "Country",
    name: "México",
  },
  sameAs: ["https://www.facebook.com/IRPmex"],
  knowsAbout: [
    "Topografía LiDAR",
    "Control GNSS RTK",
    "Ingeniería estructural",
    "Proyectos arquitectónicos",
    "Estudios hidrológicos",
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "IRP | Topografía LiDAR, Ingeniería y Arquitectura",
    template: "%s | IRP",
  },
  description:
    "Topografía LiDAR, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos con base en Puerto Vallarta.",
  applicationName: "IRP",
  keywords: [
    "topografía",
    "LiDAR",
    "DJI Matrice 400",
    "Zenmuse L3",
    "Estación Multifuncional DJI D-RTK 3",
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
    title: "IRP | Topografía LiDAR, Ingeniería y Arquitectura",
    description:
      "Captura geoespacial, análisis estructural, arquitectura e hidrología coordinados por IRP.",
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IRP Ingeniería y Proyectos" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "IRP | Ingeniería y Proyectos",
    description: "Topografía LiDAR, ingeniería estructural, arquitectura e hidrología.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(professionalServiceJsonLd).replaceAll("<", "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
