import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "../components/ContactForm";
import { SiteShell } from "../components/SiteShell";
import { createPageMetadata } from "../metadata";

export const metadata = createPageMetadata({
  title: "Contacto",
  description: "Comparte con IRP los antecedentes de tu proyecto de topografía, ingeniería, arquitectura o hidrología.",
  path: "/contacto",
});

const faqs = [
  [
    "¿Cómo inicia una solicitud?",
    "Comparte la ubicación, el objetivo y los entregables esperados. Con esa información revisamos el alcance contigo.",
  ],
  [
    "¿Dónde se encuentra IRP?",
    "Nuestra base está en Puerto Vallarta, Jalisco. La ubicación del proyecto se revisa de forma privada como parte del alcance.",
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
            <h2>Base de operación</h2>
            <div className="contact-list">
              <p>
                <MapPin size={18} />
                <span>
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
              <h3>Cobertura de proyectos</h3>
              <p>Revisamos la ubicación y la logística de cada proyecto de forma directa y privada.</p>
            </div>
            <div className="map-panel">
              <div>
                <h3>Puerto Vallarta · Proyectos en México</h3>
                <p>Comparte las coordenadas, un enlace de ubicación o los antecedentes disponibles.</p>
                <a
                  className="primary-action"
                  href="https://wa.me/523112435500?text=Hola%20IRP%2C%20quiero%20compartir%20la%20ubicaci%C3%B3n%20de%20un%20proyecto."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Compartir ubicación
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
