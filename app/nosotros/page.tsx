import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { SiteShell } from "../components/SiteShell";
import { aboutStats, affiliations, images, team, timeline, values } from "../data";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Conoce al equipo IRP, su historia, filosofía y experiencia técnica.",
  alternates: { canonical: "/nosotros" },
};

export default function NosotrosPage() {
  return (
    <SiteShell active="Nosotros" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Desde 2023</span>
          <h1>Construyendo el futuro de México</h1>
          <p>
            Somos un equipo de ingenieros, topógrafos y arquitectos enfocado en transformar ideas en estructuras
            sólidas, funcionales y técnicamente responsables.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container about-intro">
          <div>
            <span className="eyebrow">IRP</span>
            <h2>Nuestra filosofía</h2>
            <p>
              Cada proyecto se trabaja con claridad de alcance, precisión técnica y comunicación directa. Integramos
              campo, cálculo, diseño y gestión para reducir incertidumbre y mejorar decisiones de obra.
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
              <h2>Desde Puerto Vallarta hacia proyectos nacionales</h2>
              <p>Desde 2023 construimos confianza y excelencia en México.</p>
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
          <p>Profesionales con experiencia en sus especialidades.</p>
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
          <span className="eyebrow">Respaldo técnico</span>
          <h2>Reconocimientos y afiliaciones</h2>
          <p>Formación y vínculos institucionales que respaldan la calidad de nuestro trabajo.</p>
        </div>
        <div className="container affiliation-list">
          {affiliations.map((affiliation) => (
            <span key={affiliation}>
              <BadgeCheck size={19} /> {affiliation}
            </span>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-grid">
          <div>
            <h2>¿Listo para trabajar con nosotros?</h2>
            <p>Conversemos sobre tu próximo proyecto.</p>
          </div>
          <Link className="light-action" href="/contacto">
            Solicitar cotización <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
