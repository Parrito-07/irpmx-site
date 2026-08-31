"use client";

import { LoaderCircle, Send } from "lucide-react";
import { useEffect, useState } from "react";

const serviceOptions = [
  "Topografía",
  "Ingeniería estructural",
  "Proyectos arquitectónicos",
  "Estudios hidrológicos",
  "Consultoría",
  "Otro",
];

type FormStatus = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState("");
  const [selectedService, setSelectedService] = useState("");

  useEffect(() => {
    const requestedService = new URLSearchParams(window.location.search).get("servicio")?.trim();
    const matchedService = serviceOptions.find(
      (option) => option.toLocaleLowerCase("es-MX") === requestedService?.toLocaleLowerCase("es-MX"),
    );
    if (matchedService) setSelectedService(matchedService);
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
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "No se pudo enviar el mensaje.");
      form.reset();
      setSelectedService("");
      setStatus("sent");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "No se pudo enviar el mensaje.");
      setStatus("error");
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label>
        Nombre completo *
        <input name="name" required autoComplete="name" maxLength={120} />
      </label>
      <label>
        Correo electrónico *
        <input name="email" type="email" required autoComplete="email" maxLength={180} />
      </label>
      <label>
        Teléfono *
        <input name="phone" type="tel" required autoComplete="tel" maxLength={60} inputMode="tel" />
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
          value={selectedService}
          onChange={(event) => setSelectedService(event.currentTarget.value)}
        >
          <option value="" disabled>
            Selecciona un servicio
          </option>
          {serviceOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className="field-wide">
        Mensaje *
        <textarea name="message" rows={5} required maxLength={4000} />
      </label>
      <label className="honeypot" aria-hidden="true">
        Sitio web
        <input name="website" tabIndex={-1} autoComplete="off" />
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
