import { ArrowRight, BadgeCheck } from "lucide-react";
import { SiteShell } from "../components/SiteShell";
import { aboutStats, images, team, technicalStack, timeline, values } from "../data";
import { createPageMetadata } from "../metadata";

export const metadata = createPageMetadata({
  title: "Nosotros",
  description: "Conoce al equipo de IRP y su enfoque para coordinar topografía, ingeniería, arquitectura e hidrología.",
  path: "/nosotros",
});

export default function NosotrosPage() {
  return (
    <SiteShell active="Nosotros" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Desde 2023</span>
          <h1>Ingeniería coordinada desde Puerto Vallarta</h1>
          <p>
            Somos un equipo de ingeniería y arquitectura que integra información de campo, análisis, diseño y
            documentación.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container about-intro">
          <div>
            <span className="eyebrow">IRP</span>
            <h2>Nuestra filosofía</h2>
            <p>
              Trabajamos con alcance claro, criterios documentados y comunicación directa. La coordinación entre
              especialidades permite tomar decisiones con información consistente.
            </p>
            <div className="stats-row">
              {aboutStats.map((stat) => (
                <div key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
          <img src={images.aboutHero} alt="Equipo IRP" />
        </div>
      </section>

      <section className="section muted">
        <div className="container values-grid">
          {values.map(([title, description]) => (
            <article className="value-card" key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container split-grid history-grid">
          <img src={images.aboutOffice} alt="Oficina y trabajo de IRP" />
          <div>
            <div className="section-heading">
              <span className="eyebrow">Historia</span>
              <h2>Una práctica técnica en evolución</h2>
              <p>Desde 2023 desarrollamos una forma de trabajo que conecta campo, gabinete y proyecto.</p>
            </div>
            <div className="timeline-list">
              {timeline.map(([year, title, description]) => (
                <article className="timeline-item" key={year}>
                  <span>{year}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section muted" id="equipo">
        <div className="container section-heading center">
          <span className="eyebrow">Equipo</span>
          <h2>Nuestro equipo</h2>
          <p>Perfiles responsables de dirigir, analizar, diseñar y supervisar.</p>
        </div>
        <div className="container team-grid">
          {team.map((person, index) => (
            <article className={`team-card team-card-${index + 1}`} key={person.name}>
              <img src={person.image} alt={person.name} />
              <div className="team-card-body">
                <h2>{person.name}</h2>
                <p>
                  <strong>{person.role}</strong>
                  <br />
                  {person.detail}
                </p>
                <div className="tag-list">
                  {person.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container section-heading center">
          <span className="eyebrow">Ecosistema técnico</span>
          <h2>Herramientas de trabajo</h2>
          <p>Plataformas utilizadas según la disciplina y el alcance de cada proyecto.</p>
        </div>
        <div className="container affiliation-list">
          {technicalStack.map((tool) => (
            <span key={tool}>
              <BadgeCheck size={19} /> {tool}
            </span>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-grid">
          <div>
            <h2>Conversemos sobre tu proyecto</h2>
            <p>Comparte el contexto y los entregables que necesitas.</p>
          </div>
          <a className="light-action" href="/contacto">
            Solicitar cotización <ArrowRight size={18} />
          </a>
        </div>
      </section>
    </SiteShell>
  );
}
