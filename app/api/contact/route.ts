export const dynamic = "force-dynamic";

type ContactPayload = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  service?: string;
  message?: string;
  website?: string;
};

const DEFAULT_CONTACT_EMAIL = "contacto@irpmx.com";
const DEFAULT_CONTACT_FALLBACK_URL = "https://bt5v9kgq2e.c38.airoapp.ai/api/contact";

async function readRuntimeValue(key: string) {
  const fromProcess = typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (fromProcess) return fromProcess;

  try {
    const workers = (await import("cloudflare:workers")) as { env?: Record<string, string | undefined> };
    return workers.env?.[key];
  } catch {
    return undefined;
  }
}

function clean(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  let submitted: ContactPayload;
  try {
    submitted = (await request.json()) as ContactPayload;
  } catch {
    return Response.json({ error: "La información enviada no es válida." }, { status: 400 });
  }

  if (clean(submitted.website, 200)) return Response.json({ ok: true });

  const payload = {
    name: clean(submitted.name, 120),
    email: clean(submitted.email, 180),
    phone: clean(submitted.phone, 60),
    company: clean(submitted.company, 160),
    service: clean(submitted.service, 120),
    message: clean(submitted.message, 4000),
  };

  if (!payload.name || !payload.phone || !payload.service || !payload.message || !/^\S+@\S+\.\S+$/.test(payload.email)) {
    return Response.json({ error: "Revisa los campos obligatorios e intenta nuevamente." }, { status: 400 });
  }

  const resendApiKey = await readRuntimeValue("RESEND_API_KEY");
  const toEmail = (await readRuntimeValue("CONTACT_TO_EMAIL")) || DEFAULT_CONTACT_EMAIL;

  if (resendApiKey) {
    const fromEmail = (await readRuntimeValue("CONTACT_FROM_EMAIL")) || "IRP Sitio Web <sitio@irpmx.com>";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject: `Nueva solicitud IRP: ${payload.service}`,
        html: `
          <h1>Nueva solicitud desde irpmx.com</h1>
          <p><strong>Nombre:</strong> ${escapeHtml(payload.name)}</p>
          <p><strong>Correo:</strong> ${escapeHtml(payload.email)}</p>
          <p><strong>Teléfono:</strong> ${escapeHtml(payload.phone)}</p>
          <p><strong>Empresa:</strong> ${escapeHtml(payload.company || "No indicada")}</p>
          <p><strong>Servicio:</strong> ${escapeHtml(payload.service)}</p>
          <p><strong>Mensaje:</strong></p>
          <p>${escapeHtml(payload.message).replaceAll("\n", "<br>")}</p>
        `,
      }),
    });

    if (response.ok) return Response.json({ ok: true });
    return Response.json({ error: "No fue posible entregar el mensaje en este momento." }, { status: 502 });
  }

  const fallbackUrl = (await readRuntimeValue("CONTACT_API_FALLBACK_URL")) || DEFAULT_CONTACT_FALLBACK_URL;
  const response = await fetch(fallbackUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    return Response.json({ error: "No fue posible entregar el mensaje en este momento." }, { status: 502 });
  }

  return Response.json({ ok: true });
}
