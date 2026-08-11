import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProjectGallery } from "../components/ProjectGallery";
import { SiteShell } from "../components/SiteShell";
import { stats } from "../data";

export const metadata: Metadata = {
  title: "Proyectos",
  description: "Portafolio de proyectos de IRP en topografía, ingeniería estructural y arquitectura.",
  alternates: { canonical: "/proyectos" },
};

export default function ProyectosPage() {
  return (
    <SiteShell active="Proyectos" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Portafolio</span>
          <h1>Nuestros proyectos</h1>
          <p>Más de 350 proyectos completados con éxito en topografía, ingeniería estructural y arquitectura.</p>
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
            <h2>¿Tienes un proyecto en mente?</h2>
            <p>Cuéntanos el alcance y te ayudamos a convertirlo en una solución técnica viable.</p>
          </div>
          <div className="action-row cta-actions">
            <Link className="light-action" href="/contacto">
              Solicitar cotización <ArrowRight size={18} />
            </Link>
            <Link className="outline-light-action" href="/servicios">
              Ver servicios
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
