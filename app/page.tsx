import Link from "next/link";
import { ArrowRight, Building2, MapPin, Ruler } from "lucide-react";
import { SiteShell } from "./components/SiteShell";
import { images, services, stats } from "./data";

export default function Home() {
  return (
    <SiteShell>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Ingeniería de precisión · México</span>
            <h1>IRP</h1>
            <h2>Topografía, estructura, arquitectura e hidrología</h2>
            <p>
              Soluciones integrales para convertir información técnica en decisiones claras de proyecto. Fundados
              en 2023, trabajamos con precisión, tecnología de campo y enfoque constructivo.
            </p>
            <p className="hero-location">
              <MapPin size={17} /> Puerto Vallarta · Cobertura nacional
            </p>
            <div className="action-row">
              <Link className="primary-action" href="/contacto">
                Solicitar cotización <ArrowRight size={18} />
              </Link>
              <Link className="ghost-action" href="/proyectos">
                Ver proyectos
              </Link>
            </div>
          </div>
          <div className="hero-media" aria-label="Topografía IRP">
            <img src={images.topographyHero} alt="Equipo de topografía en campo" />
            <div className="metric-chip top">
              <Ruler size={20} />
              <span>Precisión</span>
              <strong>±1 mm</strong>
            </div>
            <div className="metric-chip bottom">
              <Building2 size={20} />
              <span>Proyectos activos</span>
              <strong>Todo México</strong>
            </div>
          </div>
        </div>
        <div className="container stats-row">
          {stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container section-heading">
          <span className="eyebrow">Servicios</span>
          <h2>Nuestros servicios</h2>
          <p>Soluciones integrales para proyectos de construcción, infraestructura y desarrollo urbano.</p>
        </div>
        <div className="container service-teaser-grid">
          {services.map((service) => (
            <Link className="image-card" href={`/servicios#${service.id}`} key={service.id}>
              <img src={service.image} alt={service.title} />
              <div>
                <img className="service-icon service-icon-white" src={service.iconWhite} alt="" aria-hidden="true" />
                <span>{service.title}</span>
                <p>{service.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="split-band">
        <div className="container split-grid">
          <div>
            <span className="eyebrow">Tecnología avanzada</span>
            <h2>Equipos y procesos para resultados verificables</h2>
            <p>
              Integramos LiDAR, GNSS RTK, Civil 3D, BIM y modelación especializada para producir información
              técnica lista para diseñar, construir y controlar obra.
            </p>
            <div className="tag-list">
              <span>DJI Matrice 400</span>
              <span>Zenmuse L3 LiDAR</span>
              <span>GNSS RTK</span>
              <span>AutoCAD Civil 3D</span>
              <span>BIM / Revit</span>
            </div>
          </div>
          <img src={images.homeShowcase} alt="Proyecto técnico de IRP" />
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-grid">
          <div>
            <MapPin size={24} />
            <h2>¿Listo para iniciar tu proyecto?</h2>
            <p>Contáctanos y recibe una propuesta técnica clara para tu alcance.</p>
          </div>
          <div className="action-row cta-actions">
            <Link className="light-action" href="/contacto">
              Contactar ahora <ArrowRight size={18} />
            </Link>
            <Link className="outline-light-action" href="/proyectos">
              Ver portafolio
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
