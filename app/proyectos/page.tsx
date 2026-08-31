import { ArrowRight } from "lucide-react";
import { ProjectGallery } from "../components/ProjectGallery";
import { SiteShell } from "../components/SiteShell";
import { createPageMetadata } from "../metadata";

export const metadata = createPageMetadata({
  title: "Proyectos",
  description: "Casos y proyectos de IRP en topografía LiDAR, ingeniería estructural, arquitectura e hidrología.",
  path: "/proyectos",
});

export default function ProyectosPage() {
  return (
    <SiteShell active="Proyectos" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Proyectos</span>
          <h1>Ingeniería aplicada en campo y gabinete</h1>
          <p>Conoce cómo convertimos información de campo en modelos, planos y decisiones técnicas.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <ProjectGallery />
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-grid">
          <div>
            <h2>¿Tienes información por levantar o un proyecto por coordinar?</h2>
            <p>Cuéntanos el contexto y definimos contigo un alcance técnico.</p>
          </div>
          <div className="action-row cta-actions">
            <a className="light-action" href="/contacto">
              Solicitar cotización <ArrowRight size={18} />
            </a>
            <a className="outline-light-action" href="/servicios">
              Ver servicios
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
