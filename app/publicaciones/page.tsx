import { MessageCircle } from "lucide-react";
import { PublicationGrid } from "../components/PublicationGrid";
import { SiteShell } from "../components/SiteShell";
import { createPageMetadata } from "../metadata";

export const metadata = createPageMetadata({
  title: "Publicaciones",
  description: "Avances de obra, proyectos y actividad técnica publicados por IRP en Facebook.",
  path: "/publicaciones",
});

export default function PublicacionesPage() {
  return (
    <SiteShell active="Publicaciones" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Desde el campo</span>
          <h1>Campo, obra y tecnología</h1>
          <p>Avances, procesos y aprendizajes del equipo IRP.</p>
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
