import type { Metadata } from "next";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { ProjectGallery } from "../components/ProjectGallery";
import { SiteShell } from "../components/SiteShell";
import { stats } from "../data";

export const metadata: Metadata = {
  title: "Proyectos",
  description: "Casos y proyectos de IRP en topografía LiDAR, ingeniería estructural, arquitectura e hidrología.",
  alternates: { canonical: "/proyectos" },
};

export default function ProyectosPage() {
  return (
    <SiteShell active="Proyectos" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Portafolio</span>
          <h1>Proyectos y casos técnicos</h1>
          <p>Una selección de trabajos de campo, análisis, diseño y supervisión desarrollados por IRP.</p>
          <div className="project-confidentiality">
            <ShieldCheck size={20} aria-hidden="true" />
            <p>
              Las fichas muestran como máximo municipio y estado. Se omiten cliente, domicilio, coordenadas y nombre
              del desarrollo; Paraíso 2 es la única excepción autorizada.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <ProjectGallery />
        </div>
      </section>

      <section className="section muted">
        <div className="container stats-row">
          {stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-grid">
          <div>
            <h2>¿Tienes información por levantar o un proyecto por coordinar?</h2>
            <p>Cuéntanos el contexto y definimos contigo un alcance técnico.</p>
          </div>
          <div className="action-row cta-actions">
            <a className="light-action" href="/contacto">
              Solicitar cotización <ArrowRight size={18} />
            </a>
            <a className="outline-light-action" href="/servicios">
              Ver servicios
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
