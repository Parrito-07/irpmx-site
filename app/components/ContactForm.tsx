"use client";

import { useState } from "react";
import { Send } from "lucide-react";

const serviceOptions = [
  "Topografía",
  "Ingeniería estructural",
  "Proyectos arquitectónicos",
  "Estudios hidrológicos",
  "Consultoría",
  "Otro",
];

export function ContactForm() {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = [
      "Hola, quiero solicitar una cotización para IRP.",
      `Nombre: ${data.get("name") ?? ""}`,
      `Correo: ${data.get("email") ?? ""}`,
      `Teléfono: ${data.get("phone") ?? ""}`,
      `Empresa: ${data.get("company") ?? ""}`,
      `Servicio: ${data.get("service") ?? ""}`,
      `Mensaje: ${data.get("message") ?? ""}`,
    ].join("\n");

    setSent(true);
    window.open(`https://wa.me/523112435500?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label>
        Nombre completo *
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Correo electrónico *
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Teléfono *
        <input name="phone" required autoComplete="tel" />
      </label>
      <label>
        Empresa
        <input name="company" autoComplete="organization" />
      </label>
      <label className="field-wide">
        Servicio de interés *
        <select name="service" required defaultValue="">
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
        <textarea name="message" rows={5} required />
      </label>
      <p className="form-required-note field-wide">* Campos obligatorios</p>
      <button className="primary-action field-wide" type="submit">
        <Send size={18} /> Enviar mensaje
      </button>
      {sent ? <p className="form-note field-wide">Se abrió WhatsApp con tu mensaje listo.</p> : null}
    </form>
  );
}
