"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { images, navItems } from "../data";

type SiteHeaderProps = {
  active?: string;
  overlay?: boolean;
};

export function SiteHeader({ active, overlay = false }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const updateHeader = () => setScrolled(window.scrollY > 28);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, [overlay]);

  const useWhiteLogo = overlay && !scrolled;

  return (
    <header className={`site-header${overlay ? " site-header-overlay" : ""}${scrolled ? " is-scrolled" : ""}`}>
      <div className="container header-inner">
        <Link className="brand-link" href="/" aria-label="IRP inicio">
          <img src={useWhiteLogo ? images.whiteLogo : images.logo} alt="IRP" className="brand-logo" />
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
          <summary aria-label="Abrir menú" title="Menú">
            <Menu size={24} />
          </summary>
          <nav className="mobile-nav-panel" aria-label="Principal para móvil">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} aria-current={active === item.label ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
