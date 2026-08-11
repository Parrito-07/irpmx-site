import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "../components/ContactForm";
import { SiteShell } from "../components/SiteShell";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Solicita una cotización de IRP para topografía, ingeniería, arquitectura o hidrología.",
  alternates: { canonical: "/contacto" },
};

const faqs = [
  [
    "¿Cuánto tiempo toma obtener una cotización?",
    "Normalmente respondemos en menos de 24 horas hábiles con una cotización preliminar.",
  ],
  [
    "¿Trabajan en toda la República Mexicana?",
    "Sí, tenemos experiencia en proyectos a nivel nacional y podemos desplazarnos según las necesidades del proyecto.",
  ],
  [
    "¿Ofrecen servicios de consultoría?",
    "Sí, ofrecemos consultoría especializada en topografía, ingeniería estructural y arquitectura.",
  ],
  [
    "¿Qué documentación necesito para solicitar un servicio?",
    "Depende del servicio, pero ayuda contar con planos existentes, escrituras, ubicación y descripción del proyecto.",
  ],
] as const;

export default function ContactoPage() {
  return (
    <SiteShell active="Contacto" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Contacto</span>
          <h1>Contáctanos</h1>
          <p>Estamos listos para ayudarte con tu próximo proyecto. Solicita una cotización sin compromiso.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <div className="contact-panel">
            <div className="section-heading">
              <span className="eyebrow">Cotización</span>
              <h2>Envíanos un mensaje</h2>
              <p>Completa el formulario y nos pondremos en contacto contigo a la brevedad.</p>
            </div>
            <ContactForm />
          </div>
          <aside className="contact-panel">
            <h2>Oficina principal</h2>
            <div className="contact-list">
              <p>
                <MapPin size={18} />
                <span>
                  Ixtapa 48280
                  <br />
                  Puerto Vallarta, Jalisco, México
                </span>
              </p>
              <p>
                <Phone size={18} />
                <a href="tel:+523112435500">(311) 243 5500</a>
              </p>
              <p>
                <Clock size={18} />
                <span>Lunes a viernes, 9:00 AM - 6:00 PM</span>
              </p>
            </div>
            <div className="contact-priority">
              <h3>¿Necesitas atención inmediata?</h3>
              <p>Envíanos un mensaje de WhatsApp y te responderemos a la brevedad.</p>
              <div className="response-time">
                <strong>24h</strong>
                <span>Tiempo promedio de respuesta</span>
              </div>
              <a
                className="primary-action"
                href="https://wa.me/523112435500"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} /> Abrir WhatsApp
              </a>
            </div>
            <div className="map-heading">
              <h3>Encuéntranos</h3>
              <p>Visítanos en nuestra oficina principal en Puerto Vallarta.</p>
            </div>
            <div className="map-panel">
              <div>
                <h3>Av. Real Ixtapa</h3>
                <p>Puerto Vallarta, Jalisco</p>
                <a
                  className="primary-action"
                  href="https://www.google.com/maps/search/?api=1&query=Ixtapa%2048280%20Puerto%20Vallarta%20Jalisco"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver en Google Maps
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="section muted">
        <div className="container section-heading center">
          <span className="eyebrow">FAQ</span>
          <h2>Preguntas frecuentes</h2>
        </div>
        <div className="container values-grid">
          {faqs.map(([question, answer]) => (
            <article className="faq-card" key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
