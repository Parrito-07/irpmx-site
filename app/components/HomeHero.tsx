"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { services, stats } from "../data";

const phrases = ["Diseñado con precisión", "Construido con excelencia"] as const;

export function HomeHero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % services.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, []);

  const activeService = services[activeIndex];

  return (
    <>
      <section className="home-hero" aria-label="IRP Ingeniería y Proyectos">
        <div className="home-hero-images" aria-hidden="true">
          {services.map((service, index) => (
            <img
              key={service.id}
              src={service.image}
              alt=""
              className={index === activeIndex ? "active" : ""}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
          ))}
        </div>
        <div className="home-hero-shade" aria-hidden="true" />

        <div className="container home-hero-inner">
          <div className="home-hero-copy">
          <span className="hero-kicker">Ingeniería de precisión · México</span>
          <h1>IRP</h1>
          <p className="hero-phrase" key={`${activeIndex}-phrase`}>
            {phrases[activeIndex % phrases.length]}
          </p>
          <div className="hero-discipline" aria-live="polite">
            <img src={activeService.iconWhite} alt="" aria-hidden="true" />
            <h2>{activeService.title}</h2>
          </div>
          <p className="hero-summary">
            Soluciones de topografía, estructura, arquitectura e hidrología para convertir información técnica en
            decisiones claras de proyecto.
          </p>
          <p className="hero-location">
            <MapPin size={17} /> Puerto Vallarta · Cobertura nacional
          </p>
          <div className="action-row">
            <Link className="primary-action" href="/contacto">
              Solicitar cotización <ArrowRight size={18} />
            </Link>
            <Link className="hero-outline-action" href="/proyectos">
              Ver proyectos
            </Link>
          </div>
          </div>

          <nav className="hero-service-orbit" aria-label="Áreas de especialidad">
            {services.map((service, index) => (
              <Link
                href={`/servicios#${service.id}`}
                key={service.id}
                className={`hero-service-link service-position-${index + 1}${index === activeIndex ? " active" : ""}`}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                aria-current={index === activeIndex ? "true" : undefined}
              >
                <img src={service.iconWhite} alt="" aria-hidden="true" />
                <span>{service.title}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="container hero-progress" aria-hidden="true">
          {services.map((service, index) => (
            <span key={service.id} className={index === activeIndex ? "active" : ""} />
          ))}
        </div>
      </section>

      <section className="hero-stats-band" aria-label="Resultados IRP">
        <div className="container stats-row">
          {stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
