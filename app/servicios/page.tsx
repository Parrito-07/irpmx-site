import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { SiteShell } from "../components/SiteShell";
import { processSteps, services } from "../data";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Servicios de topografía, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos de IRP.",
  alternates: { canonical: "/servicios" },
};

export default function ServiciosPage() {
  return (
    <SiteShell active="Servicios" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Nuestras especialidades</span>
          <h1>Servicios de ingeniería de alto nivel</h1>
          <p>
            Soluciones integrales en topografía, ingeniería estructural, arquitectura e hidrología para proyectos de
            cualquier escala y complejidad.
          </p>
          <div className="tag-list">
            {services.map((service) => (
              <a href={`#${service.id}`} key={service.id}>
                {service.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {services.map((service) => (
            <article className="service-detail" id={service.id} key={service.id}>
              <div>
                <div className="service-title-row">
                  <img className="service-icon" src={service.iconPrimary} alt="" aria-hidden="true" />
                  <h2>{service.title}</h2>
                </div>
                <h3>{service.subtitle}</h3>
                <p>{service.description}</p>
                <Link className="primary-action" href="/contacto">
                  Solicitar cotización <ArrowRight size={18} />
                </Link>
                <h3>Servicios específicos</h3>
                <ul className="service-feature-grid">
                  {service.features.map((feature) => (
                    <li key={feature.title}>
                      <strong>{feature.title}</strong>
                      <span>{feature.description}</span>
                    </li>
                  ))}
                </ul>
                <h3>Entregables</h3>
                <ul className="check-grid">
                  {service.deliverables.map((deliverable) => (
                    <li key={deliverable}>{deliverable}</li>
                  ))}
                </ul>
                <h3>Tecnología utilizada</h3>
                <div className="tag-list">
                  {service.technology.map((tool) => (
                    <span key={tool}>{tool}</span>
                  ))}
                </div>
              </div>
              <img src={service.image} alt={service.title} />
            </article>
          ))}
        </div>
      </section>

      <section className="section muted">
        <div className="container section-heading center">
          <span className="eyebrow">Proceso</span>
          <h2>Nuestro proceso de trabajo</h2>
          <p>Un método probado para entregar información técnica clara, útil y verificable.</p>
        </div>
        <div className="container process-grid">
          {processSteps.map(([number, title, description]) => (
            <div className="step-card" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-grid">
          <div>
            <Phone size={24} />
            <h2>¿Necesitas alguno de nuestros servicios?</h2>
            <p>Solicita una consulta sin costo y definimos el alcance técnico de tu proyecto.</p>
          </div>
          <div className="action-row cta-actions">
            <Link className="light-action" href="/contacto">
              Contactar ahora <ArrowRight size={18} />
            </Link>
            <a className="outline-light-action" href="tel:+523112435500">
              Llamar ahora <Phone size={18} />
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
