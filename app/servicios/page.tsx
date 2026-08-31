import { ArrowRight, Phone } from "lucide-react";
import { SiteShell } from "../components/SiteShell";
import { processSteps, services } from "../data";
import { createPageMetadata } from "../metadata";

export const metadata = createPageMetadata({
  title: "Servicios",
  description:
    "Topografía LiDAR, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos de IRP.",
  path: "/servicios",
});

export default function ServiciosPage() {
  return (
    <SiteShell active="Servicios" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Nuestras especialidades</span>
          <h1>Servicios técnicos para cada etapa del proyecto</h1>
          <p>
            Coordinamos topografía, ingeniería estructural, arquitectura e hidrología con alcances y entregables
            definidos.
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
                <a className="primary-action" href={`/contacto?servicio=${encodeURIComponent(service.title)}`}>
                  Solicitar cotización <ArrowRight size={18} />
                </a>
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
          <h2>Del alcance a la entrega</h2>
          <p>Un flujo ordenado para documentar decisiones y mantener trazabilidad técnica.</p>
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
            <h2>Define el siguiente paso de tu proyecto</h2>
            <p>Compártenos la ubicación, los antecedentes y el entregable que necesitas.</p>
          </div>
          <div className="action-row cta-actions">
            <a className="light-action" href="/contacto">
              Contactar ahora <ArrowRight size={18} />
            </a>
            <a className="outline-light-action" href="tel:+523112435500">
              Llamar ahora <Phone size={18} />
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
