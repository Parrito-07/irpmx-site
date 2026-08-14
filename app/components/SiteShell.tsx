import { Building2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { images } from "../data";
import { CookieNotice } from "./CookieNotice";
import { HomeLogoMorph } from "./HomeLogoMorph";
import { SiteHeader } from "./SiteHeader";

type SiteShellProps = {
  active?: string;
  darkHeader?: boolean;
  home?: boolean;
  children: React.ReactNode;
};

export function SiteShell({ active, darkHeader = false, home = false, children }: SiteShellProps) {
  const overlayHeader = darkHeader || home;

  return (
    <div className="site-shell">
      <SiteHeader active={active} overlay={overlayHeader} home={home} />
      {home ? <HomeLogoMorph /> : null}
      <main className={overlayHeader ? `overlay-header-main${home ? " home-header-main" : ""}` : undefined}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <img src={images.whiteLogo} alt="IRP" className="footer-logo" />
            <p>Topografía, ingeniería estructural, proyectos arquitectónicos y estudios hidrológicos.</p>
            <div className="footer-social">
              <a href="https://www.facebook.com/IRPmex" aria-label="Facebook IRP">
                <MessageCircle size={18} />
              </a>
              <a href="tel:+523112435500" aria-label="Llamar a IRP">
                <Phone size={18} />
              </a>
              <a href="/contacto" aria-label="Contacto IRP">
                <Mail size={18} />
              </a>
            </div>
          </div>
          <FooterList
            title="Servicios"
            links={[
              ["/servicios#topografia", "Topografía"],
              ["/servicios#ingenieria", "Ingeniería estructural"],
              ["/servicios#arquitectura", "Arquitectura"],
              ["/servicios#hidrologia", "Estudios hidrológicos"],
            ]}
          />
          <FooterList
            title="Empresa"
            links={[
              ["/nosotros", "Nosotros"],
              ["/proyectos", "Proyectos"],
              ["/publicaciones", "Publicaciones"],
              ["/nosotros#equipo", "Equipo"],
              ["/contacto", "Contacto"],
            ]}
          />
          <div className="footer-list">
            <h3>Legal</h3>
            <a href="/privacidad">Aviso de privacidad</a>
            <a href="/terminos">Términos y condiciones</a>
          </div>
          <div className="footer-contact">
            <h3>Contacto</h3>
            <p>
              <MapPin size={16} /> Ixtapa 48280, Puerto Vallarta, Jalisco
            </p>
            <p>
              <Phone size={16} /> (311) 243 5500
            </p>
            <p>
              <Building2 size={16} /> Lunes a viernes, 9:00 AM - 6:00 PM
            </p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} IRP. Todos los derechos reservados.</span>
          <span>Construido con excelencia · Diseñado con precisión</span>
        </div>
      </footer>
      <CookieNotice />
    </div>
  );
}

function FooterList({ title, links }: { title: string; links: Array<[string, string]> }) {
  return (
    <div className="footer-list">
      <h3>{title}</h3>
      {links.map(([href, label]) => (
        <a href={href} key={href}>
          {label}
        </a>
      ))}
    </div>
  );
}
