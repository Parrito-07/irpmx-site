import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { PublicationGrid } from "../components/PublicationGrid";
import { SiteShell } from "../components/SiteShell";

export const metadata: Metadata = {
  title: "Publicaciones",
  description: "Noticias, proyectos y novedades de IRP directamente desde Facebook.",
  alternates: { canonical: "/publicaciones" },
};

export default function PublicacionesPage() {
  return (
    <SiteShell active="Publicaciones" darkHeader>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Facebook</span>
          <h1>Publicaciones</h1>
          <p>Noticias, proyectos y novedades directamente desde nuestra página de Facebook.</p>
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
