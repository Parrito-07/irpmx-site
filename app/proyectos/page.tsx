import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { SiteShell } from "../components/SiteShell";
import { projects, stats } from "../data";

export const metadata: Metadata = {
  title: "Proyectos",
  description: "Portafolio de proyectos de IRP en topografía, ingeniería estructural y arquitectura.",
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
        <div className="container project-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.title}>
              <img src={project.image} alt={project.title} />
              <div className="project-card-body">
                <div className="project-meta">
                  <span>{project.year}</span>
                  <span>
                    <MapPin size={14} /> {project.location}
                  </span>
                </div>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <div className="tag-list">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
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
          <Link className="light-action" href="/contacto">
            Solicitar cotización <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
