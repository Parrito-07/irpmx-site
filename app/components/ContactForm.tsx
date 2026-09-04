"use client";

import { LoaderCircle, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { contactServiceOptions } from "../contact-config";

type FormStatus = "idle" | "sending" | "sent" | "error";

const genericSubmitError = "No se pudo enviar el mensaje.";

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState("");
  const serviceSelectRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    const requestedService = new URLSearchParams(window.location.search).get("servicio")?.trim();
    const matchedService = contactServiceOptions.find(
      (option) => option.toLocaleLowerCase("es-MX") === requestedService?.toLocaleLowerCase("es-MX"),
    );
    if (matchedService && serviceSelectRef.current) serviceSelectRef.current.value = matchedService;
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !result?.ok) {
        setError(typeof result?.error === "string" ? result.error : genericSubmitError);
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setError(genericSubmitError);
      setStatus("error");
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label>
        Nombre completo *
        <input name="name" required autoComplete="name" minLength={2} maxLength={120} />
      </label>
      <label>
        Correo electrónico *
        <input name="email" type="email" required autoComplete="email" maxLength={180} />
      </label>
      <label>
        Teléfono *
        <input name="phone" type="tel" required autoComplete="tel" minLength={7} maxLength={32} inputMode="tel" />
      </label>
      <label>
        Empresa
        <input name="company" autoComplete="organization" maxLength={160} />
      </label>
      <label className="field-wide">
        Servicio de interés *
        <select
          name="service"
          required
          ref={serviceSelectRef}
          defaultValue=""
        >
          <option value="" disabled>
            Selecciona un servicio
          </option>
          {contactServiceOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className="field-wide">
        Mensaje *
        <textarea name="message" rows={5} required minLength={10} maxLength={4000} />
      </label>
      <label className="honeypot" aria-hidden="true">
        Sitio web
        <input name="website" tabIndex={-1} autoComplete="off" maxLength={200} />
      </label>
      <p className="form-required-note field-wide">* Campos obligatorios</p>
      <p className="form-privacy field-wide">
        Usaremos tus datos solo para atender esta solicitud. Consulta el <a href="/privacidad">aviso de privacidad</a>.
      </p>
      <button className="primary-action field-wide" type="submit" disabled={status === "sending"}>
        {status === "sending" ? <LoaderCircle className="spin" size={18} /> : <Send size={18} />}
        {status === "sending" ? "Enviando..." : "Enviar mensaje"}
      </button>
      <div className="form-feedback field-wide" aria-live="polite">
        {status === "sent" ? (
          <p className="form-note">Mensaje enviado. Te responderemos desde contacto@irpmx.com.</p>
        ) : null}
        {status === "error" ? (
          <p className="form-error">
            {error} Puedes escribir a <a href="mailto:contacto@irpmx.com">contacto@irpmx.com</a> o usar WhatsApp.
          </p>
        ) : null}
      </div>
    </form>
  );
}
