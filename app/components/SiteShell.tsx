import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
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
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <SiteHeader active={active} overlay={overlayHeader} home={home} />
      {home ? <HomeLogoMorph /> : null}
      <main id="main-content" className={overlayHeader ? `overlay-header-main${home ? " home-header-main" : ""}` : undefined}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <img src={images.whiteLogo} alt="IRP" className="footer-logo" />
            <p>Topografía LiDAR, control GNSS RTK e ingeniería aplicada en México.</p>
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
            <a
              className="footer-contact-row"
              href="https://www.google.com/maps/search/?api=1&query=Puerto%20Vallarta%20Jalisco"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={16} /> Puerto Vallarta, Jalisco
            </a>
            <a className="footer-contact-row" href="tel:+523112435500">
              <Phone size={16} /> (311) 243 5500
            </a>
            <a className="footer-contact-row" href="mailto:contacto@irpmx.com">
              <Mail size={16} /> contacto@irpmx.com
            </a>
            <span className="footer-contact-row">
              <Clock size={16} /> Lunes a viernes, 9:00 AM - 6:00 PM
            </span>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} IRP. Todos los derechos reservados.</span>
          <span>Diseñado con precisión · Construido con excelencia</span>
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
