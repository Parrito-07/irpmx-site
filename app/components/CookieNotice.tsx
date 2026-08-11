"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "irp-privacy-notice";

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(window.localStorage.getItem(STORAGE_KEY) !== "accepted");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function acceptNotice() {
    window.localStorage.setItem(STORAGE_KEY, "accepted");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside className="privacy-notice" aria-label="Aviso de privacidad">
      <button type="button" className="privacy-close" onClick={acceptNotice} aria-label="Cerrar aviso" title="Cerrar">
        <X size={19} />
      </button>
      <strong>Tu privacidad importa</strong>
      <p>
        Este sitio utiliza únicamente almacenamiento esencial para recordar esta elección. No activamos cookies
        publicitarias.
      </p>
      <div>
        <Link href="/privacidad">Leer aviso</Link>
        <button type="button" className="primary-action" onClick={acceptNotice}>
          Entendido
        </button>
      </div>
    </aside>
  );
}
