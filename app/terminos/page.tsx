import { SiteShell } from "../components/SiteShell";
import { createPageMetadata } from "../metadata";

export const metadata = createPageMetadata({
  title: "Términos y condiciones",
  description: "Términos de uso del sitio web de IRP.",
  path: "/terminos",
});

export default function TerminosPage() {
  return (
    <SiteShell darkHeader>
      <section className="page-hero legal-hero">
        <div className="container">
          <span className="eyebrow">Legal</span>
          <h1>Términos y condiciones</h1>
          <p>Última actualización: agosto de 2026.</p>
        </div>
      </section>
      <section className="section">
        <article className="container legal-content">
          <h2>Uso del sitio</h2>
          <p>
            Este sitio presenta información general sobre los servicios y proyectos de IRP. Su contenido no sustituye
            una propuesta técnica, contrato, memoria de cálculo, dictamen ni documento firmado para un proyecto.
          </p>
          <h2>Cotizaciones y alcances</h2>
          <p>
            Las solicitudes enviadas mediante el formulario son informativas. Los alcances, tiempos, costos,
            entregables y responsabilidades de cada servicio se formalizan por escrito entre IRP y el cliente.
          </p>
          <h2>Propiedad intelectual</h2>
          <p>
            La identidad IRP, textos, fotografías, planos, modelos y demás materiales propios están protegidos por la
            legislación aplicable. Las publicaciones incorporadas desde Facebook conservan la referencia a su fuente.
          </p>
          <h2>Disponibilidad y enlaces externos</h2>
          <p>
            Procuramos mantener información correcta y disponible, pero servicios externos como Facebook, WhatsApp o
            mapas pueden cambiar o interrumpirse sin control de IRP.
          </p>
          <h2>Contacto</h2>
          <p>
            Para dudas relacionadas con estos términos, escribe a
            <a href="mailto:contacto@irpmx.com"> contacto@irpmx.com</a>.
          </p>
        </article>
      </section>
    </SiteShell>
  );
}
