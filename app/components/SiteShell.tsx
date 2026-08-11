import Link from "next/link";
import { Building2, Mail, MapPin, Menu, MessageCircle, Phone } from "lucide-react";
import { images, navItems } from "../data";

type SiteShellProps = {
  active?: string;
  darkHeader?: boolean;
  children: React.ReactNode;
};

export function SiteShell({ active, darkHeader = false, children }: SiteShellProps) {
  return (
    <div className="site-shell">
      <header className={`site-header ${darkHeader ? "site-header-dark" : ""}`}>
        <div className="container header-inner">
          <Link className="brand-link" href="/" aria-label="IRP inicio">
            <img src={darkHeader ? images.whiteLogo : images.logo} alt="IRP" className="brand-logo" />
          </Link>
          <nav className="desktop-nav" aria-label="Principal">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={active === item.label ? "nav-link active" : "nav-link"}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link className="quote-button" href="/contacto">
            Cotizar
          </Link>
          <details className="mobile-nav">
            <summary aria-label="Abrir menú">
              <Menu size={24} />
            </summary>
            <div className="mobile-nav-panel">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </header>
      <main>{children}</main>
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
            <span id="privacidad">Aviso de privacidad</span>
            <span id="terminos">Términos y condiciones</span>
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
          <span>© 2023 IRP. Todos los derechos reservados.</span>
          <span>Construido con excelencia · Diseñado con precisión</span>
        </div>
      </footer>
    </div>
  );
}

function FooterList({ title, links }: { title: string; links: Array<[string, string]> }) {
  return (
    <div className="footer-list">
      <h3>{title}</h3>
      {links.map(([href, label]) => (
        <Link href={href} key={href}>
          {label}
        </Link>
      ))}
    </div>
  );
}
