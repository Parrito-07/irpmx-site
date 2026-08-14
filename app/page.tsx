import { ArrowRight, MapPin } from "lucide-react";
import { HomeHero } from "./components/HomeHero";
import { SiteShell } from "./components/SiteShell";
import { images, services } from "./data";

export default function Home() {
  return (
    <SiteShell home>
      <HomeHero />

      <section className="section">
        <div className="container section-heading">
          <span className="eyebrow">Servicios</span>
          <h2>Especialidades coordinadas</h2>
          <p>Campo, análisis y diseño integrados según el alcance de cada proyecto.</p>
        </div>
        <div className="container service-teaser-grid">
          {services.map((service) => (
            <a className="image-card" href={`/servicios#${service.id}`} key={service.id}>
              <img src={service.image} alt={service.title} />
              <div>
                <img className="service-icon service-icon-white" src={service.iconWhite} alt="" aria-hidden="true" />
                <span>{service.title}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="split-band">
        <div className="container split-grid">
          <div>
            <span className="eyebrow">Tecnología geoespacial</span>
            <h2>Captura, control y procesamiento en un mismo flujo</h2>
            <p>
              Integramos DJI Matrice 400, Zenmuse L3 y Estación Multifuncional DJI D-RTK 3 para documentar el
              terreno y convertir la captura de campo en información técnica de proyecto.
            </p>
            <div className="tag-list">
              <span>DJI Matrice 400</span>
              <span>Zenmuse L3</span>
              <span>Estación Multifuncional DJI D-RTK 3</span>
              <span>DJI Terra</span>
              <span>AutoCAD Civil 3D</span>
            </div>
          </div>
          <div className="technology-gallery">
            <figure className="technology-image-primary">
              <img src={images.topographyField} alt="Captura aérea para un levantamiento LiDAR en San Blas" />
              <figcaption>Captura aérea · San Blas</figcaption>
            </figure>
            <figure className="technology-image-detail">
              <img
                src={images.aerialCoast}
                alt="Captura aérea de costa, vegetación y escurrimientos realizada con Zenmuse L3"
              />
              <figcaption>Captura RGB · Zenmuse L3</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-grid">
          <div>
            <MapPin size={24} />
            <h2>Conversemos sobre tu proyecto</h2>
            <p>Comparte la ubicación, los antecedentes y el entregable que necesitas.</p>
          </div>
          <div className="action-row cta-actions">
            <a className="light-action" href="/contacto">
              Contactar ahora <ArrowRight size={18} />
            </a>
            <a className="outline-light-action" href="/proyectos">
              Ver portafolio
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
