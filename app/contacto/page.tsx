import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "../components/ContactForm";
import { SiteShell } from "../components/SiteShell";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Comparte con IRP los antecedentes de tu proyecto de topografía, ingeniería, arquitectura o hidrología.",
  alternates: { canonical: "/contacto" },
};

const faqs = [
  [
    "¿Cómo inicia una solicitud?",
    "Comparte la ubicación, el objetivo y los entregables esperados. Con esa información revisamos el alcance contigo.",
  ],
  [
    "¿Dónde se encuentra IRP?",
    "Nuestra base está en Ixtapa, Puerto Vallarta, Jalisco. La ubicación del proyecto se revisa como parte del alcance.",
  ],
  [
    "¿Qué disciplinas pueden integrar?",
    "Topografía, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos.",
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
          <p>Comparte el contexto de tu proyecto para revisar necesidades, alcance y entregables.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <div className="contact-panel">
            <div className="section-heading">
              <span className="eyebrow">Cotización</span>
              <h2>Cuéntanos qué necesitas</h2>
              <p>Incluye la ubicación, los antecedentes disponibles y el resultado que esperas recibir.</p>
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
              <h3>¿Prefieres escribir por WhatsApp?</h3>
              <p>Usa este canal para compartir una consulta o los datos iniciales de tu proyecto.</p>
              <div className="response-time">
                <strong>WhatsApp</strong>
                <span>Canal directo de contacto</span>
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
              <p>Consulta la ubicación de nuestra oficina en Puerto Vallarta.</p>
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
