import type { Metadata } from "next";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { PublicationGrid } from "../components/PublicationGrid";
import { SiteShell } from "../components/SiteShell";

export const metadata: Metadata = {
  title: "Publicaciones",
  description: "Avances de obra, proyectos y actividad técnica publicados por IRP en Facebook.",
  alternates: { canonical: "/publicaciones" },
};

export default function PublicacionesPage() {
  return (
    <SiteShell active="Publicaciones" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Actividad reciente</span>
          <h1>Publicaciones de IRP</h1>
          <p>
            Avances de obra, trabajo de campo y proyectos compartidos desde Facebook. El contenido se sincroniza al
            abrir esta página y puede tardar algunos minutos en reflejar una publicación nueva.
          </p>
          <div className="project-confidentiality">
            <ShieldCheck size={20} aria-hidden="true" />
            <p>
              El sitio etiqueta cada publicación automáticamente y genera una ficha pública sin nombres de clientes,
              desarrollos, domicilios ni ubicaciones inferiores al municipio. Los medios se muestran sólo después de
              una revisión de privacidad.
            </p>
          </div>
          <div className="tag-list">
            <a href="https://www.facebook.com/IRPmex" target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} /> facebook.com/IRPmex
            </a>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <PublicationGrid />
        </div>
      </section>
    </SiteShell>
  );
}
