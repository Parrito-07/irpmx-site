"use client";

import { ArrowRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { images, navItems } from "../data";

type SiteHeaderProps = {
  active?: string;
  overlay?: boolean;
  home?: boolean;
};

export function SiteHeader({ active, overlay = false, home = false }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const updateHeader = () => setScrolled(window.scrollY > (home ? 32 : 28));
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, [home, overlay]);

  const useWhiteLogo = overlay && !scrolled && !home;

  return (
    <header
      className={`site-header${overlay ? " site-header-overlay" : ""}${home ? " site-header-home" : ""}${scrolled ? " is-scrolled" : ""}`}
    >
      <div className="container header-inner">
        {/* Native navigation avoids a vinext prefetch error on the hosted runtime. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="brand-link" href="/" aria-label="IRP inicio">
          <img
            src={useWhiteLogo ? images.whiteLogo : images.logo}
            alt="IRP"
            className="brand-logo"
            data-home-logo-target={home ? "" : undefined}
          />
        </a>
        <nav className="desktop-nav" aria-label="Principal">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={active === item.label ? "nav-link active" : "nav-link"}
              aria-current={active === item.label ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <a className="quote-button" href="/contacto">
          Cotizar
        </a>
        <details className="mobile-nav">
          <summary aria-label="Abrir menú" title="Menú">
            <Menu size={24} />
          </summary>
          <nav className="mobile-nav-panel" aria-label="Principal para móvil">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} aria-current={active === item.label ? "page" : undefined}>
                {item.label}
              </a>
            ))}
            <a className="mobile-quote-link" href="/contacto">
              Solicitar cotización <ArrowRight size={17} />
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}
