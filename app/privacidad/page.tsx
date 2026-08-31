import { SiteShell } from "../components/SiteShell";
import { createPageMetadata } from "../metadata";

export const metadata = createPageMetadata({
  title: "Aviso de privacidad",
  description: "Aviso de privacidad de IRP para visitantes y clientes.",
  path: "/privacidad",
});

export default function PrivacidadPage() {
  return (
    <SiteShell darkHeader>
      <section className="page-hero legal-hero">
        <div className="container">
          <span className="eyebrow">Legal</span>
          <h1>Aviso de privacidad</h1>
          <p>Última actualización: agosto de 2026.</p>
        </div>
      </section>
      <section className="section">
        <article className="container legal-content">
          <h2>Responsable de la información</h2>
          <p>
            IRP, con operación principal en Puerto Vallarta, Jalisco, es responsable del tratamiento de los datos
            personales recibidos mediante este sitio y sus canales de contacto.
          </p>
          <h2>Datos que podemos recibir</h2>
          <p>
            Podemos recibir nombre, correo electrónico, teléfono, empresa, servicio de interés y la información que
            decidas incluir en tu mensaje o solicitud de cotización.
          </p>
          <h2>Finalidades</h2>
          <p>
            Utilizamos estos datos para responder solicitudes, preparar cotizaciones, dar seguimiento a proyectos y
            mantener comunicación relacionada con los servicios solicitados. No vendemos datos personales.
          </p>
          <h2>Conservación y transferencias</h2>
          <p>
            Conservamos la información únicamente durante el tiempo necesario para atender la solicitud y cumplir
            obligaciones aplicables. Los proveedores técnicos que intervengan en la entrega de mensajes deberán
            tratar la información exclusivamente para ese propósito.
          </p>
          <h2>Derechos y contacto</h2>
          <p>
            Para solicitar acceso, rectificación, cancelación u oposición al tratamiento de tus datos, escribe a
            <a href="mailto:contacto@irpmx.com"> contacto@irpmx.com</a>. Incluye tu nombre y una descripción clara de
            la solicitud.
          </p>
        </article>
      </section>
    </SiteShell>
  );
}
