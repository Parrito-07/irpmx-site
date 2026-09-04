import { contactServiceOptions } from "../../contact-config";

export const dynamic = "force-dynamic";

type ContactPayload = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  message: string;
};

type ParsedSubmission =
  | { kind: "contact"; payload: ContactPayload }
  | { kind: "honeypot" }
  | { kind: "invalid" };

type DeliveryProvider = "resend" | "legacy-contact" | "none";

type DeliveryResult =
  | { ok: true }
  | { ok: false; status: 502 | 503 | 504 };

const MAX_BODY_BYTES = 16 * 1024;
const PROVIDER_TIMEOUT_MS = 8_000;
const DEFAULT_CONTACT_EMAIL = "contacto@irpmx.com";
const RESEND_ENDPOINT = "https://api.resend.com/emails";
const PRODUCTION_HOSTS = new Set(["irpmx.com", "www.irpmx.com"]);
const PRODUCTION_ORIGINS = new Set(["https://irpmx.com", "https://www.irpmx.com"]);
const ALLOWED_FIELDS = new Set(["name", "email", "phone", "company", "service", "message", "website"]);
const ALLOWED_SERVICES = new Set<string>(contactServiceOptions);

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

function jsonResponse(body: Record<string, unknown>, status = 200, headers?: HeadersInit) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function isJsonContentType(value: string | null) {
  if (!value) return false;
  return /^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?\s*$/i.test(value);
}

function isLoopbackHostname(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname === "::1";
}

function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("Origin");
  if (origin === null) return true;

  try {
    const requestUrl = new URL(request.url);
    const originUrl = new URL(origin);
    const requestHostname = requestUrl.hostname.toLowerCase();
    const originHostname = originUrl.hostname.toLowerCase();

    if (originUrl.username || originUrl.password || originUrl.search || originUrl.hash || originUrl.pathname !== "/") {
      return false;
    }

    if (PRODUCTION_HOSTS.has(requestHostname)) {
      return PRODUCTION_ORIGINS.has(originUrl.origin);
    }

    if (isLoopbackHostname(requestHostname)) {
      return (
        isLoopbackHostname(originHostname) &&
        (originUrl.protocol === "http:" || originUrl.protocol === "https:")
      );
    }

    return false;
  } catch {
    return false;
  }
}

async function readBodyWithLimit(request: Request) {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength !== null) {
    const normalizedLength = contentLength.trim();
    if (!/^\d+$/.test(normalizedLength)) return { kind: "invalid" as const };

    const declaredLength = Number(normalizedLength);
    if (!Number.isSafeInteger(declaredLength)) return { kind: "invalid" as const };
    if (declaredLength > MAX_BODY_BYTES) return { kind: "too-large" as const };
  }

  if (!request.body) return { kind: "ok" as const, text: "" };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return { kind: "too-large" as const };
      }
      chunks.push(value);
    }

    const body = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return { kind: "ok" as const, text: new TextDecoder("utf-8", { fatal: true }).decode(body) };
  } catch {
    await reader.cancel().catch(() => undefined);
    return { kind: "invalid" as const };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasInvalidSingleLineCharacters(value: string) {
  return Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return codePoint <= 31 || codePoint === 127;
  });
}

function hasInvalidMessageCharacters(value: string) {
  return Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    const permittedWhitespace = codePoint === 9 || codePoint === 10 || codePoint === 13;
    return (codePoint <= 31 && !permittedWhitespace) || codePoint === 127;
  });
}

function requiredString(
  submitted: Record<string, unknown>,
  key: string,
  minimumLength: number,
  maximumLength: number,
  multiline = false,
) {
  const rawValue = submitted[key];
  if (typeof rawValue !== "string") return null;

  const value = rawValue.trim();
  if (value.length < minimumLength || value.length > maximumLength) return null;
  if (multiline ? hasInvalidMessageCharacters(value) : hasInvalidSingleLineCharacters(value)) return null;
  return value;
}

function optionalString(submitted: Record<string, unknown>, key: string, maximumLength: number) {
  const rawValue = submitted[key];
  if (rawValue === undefined) return "";
  if (typeof rawValue !== "string") return null;

  const value = rawValue.trim();
  if (value.length > maximumLength || hasInvalidSingleLineCharacters(value)) return null;
  return value;
}

function parseSubmission(submitted: unknown): ParsedSubmission {
  if (!isRecord(submitted)) return { kind: "invalid" };
  if (Object.keys(submitted).some((key) => !ALLOWED_FIELDS.has(key))) return { kind: "invalid" };

  const website = optionalString(submitted, "website", 200);
  if (website === null) return { kind: "invalid" };
  if (website) return { kind: "honeypot" };

  const name = requiredString(submitted, "name", 2, 120);
  const email = requiredString(submitted, "email", 5, 180);
  const phone = requiredString(submitted, "phone", 7, 32);
  const company = optionalString(submitted, "company", 160);
  const service = requiredString(submitted, "service", 1, 80);
  const message = requiredString(submitted, "message", 10, 4_000, true);

  if (!name || !email || !phone || company === null || !service || !message) return { kind: "invalid" };
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return { kind: "invalid" };
  if (!/^[+\d\s().-]+$/.test(phone)) return { kind: "invalid" };

  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) return { kind: "invalid" };
  if (!ALLOWED_SERVICES.has(service)) return { kind: "invalid" };

  return {
    kind: "contact",
    payload: { name, email, phone, company, service, message },
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function logDeliveryFailure(provider: DeliveryProvider, reason: string, httpStatus?: number) {
  console.error("contact_delivery_failure", {
    provider,
    reason,
    ...(httpStatus === undefined ? {} : { http_status: httpStatus }),
  });
}

async function deliverWithTimeout(
  provider: Exclude<DeliveryProvider, "none">,
  url: string,
  init: Omit<RequestInit, "signal">,
): Promise<DeliveryResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...init, redirect: "error", signal: controller.signal });
    if (response.ok) return { ok: true };

    logDeliveryFailure(provider, "http_error", response.status);
    return { ok: false, status: 502 };
  } catch {
    if (controller.signal.aborted) {
      logDeliveryFailure(provider, "timeout");
      return { ok: false, status: 504 };
    }

    logDeliveryFailure(provider, "network_error");
    return { ok: false, status: 502 };
  } finally {
    clearTimeout(timeout);
  }
}

function configuredHttpsEndpoint(value: string | undefined) {
  if (!value?.trim()) return null;

  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return null;
    return url.href;
  } catch {
    return null;
  }
}

async function deliverContact(payload: ContactPayload): Promise<DeliveryResult> {
  const resendApiKey = (await readRuntimeValue("RESEND_API_KEY"))?.trim();
  const toEmail = (await readRuntimeValue("CONTACT_TO_EMAIL"))?.trim() || DEFAULT_CONTACT_EMAIL;

  if (resendApiKey) {
    const fromEmail =
      (await readRuntimeValue("CONTACT_FROM_EMAIL"))?.trim() || "IRP Sitio Web <sitio@irpmx.com>";

    return deliverWithTimeout("resend", RESEND_ENDPOINT, {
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
  }

  const legacyEndpoint = configuredHttpsEndpoint(await readRuntimeValue("CONTACT_API_FALLBACK_URL"));
  if (!legacyEndpoint) {
    logDeliveryFailure("none", "not_configured");
    return { ok: false, status: 503 };
  }

  return deliverWithTimeout("legacy-contact", legacyEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function POST(request: Request) {
  if (!isJsonContentType(request.headers.get("Content-Type"))) {
    return jsonResponse({ error: "Tipo de contenido no compatible." }, 415);
  }

  if (!isAllowedOrigin(request)) {
    return jsonResponse({ error: "Origen no permitido." }, 403);
  }

  const body = await readBodyWithLimit(request);
  if (body.kind === "too-large") {
    return jsonResponse({ error: "La solicitud es demasiado grande." }, 413);
  }
  if (body.kind === "invalid") {
    return jsonResponse({ error: "La información enviada no es válida." }, 400);
  }

  let submitted: unknown;
  try {
    submitted = JSON.parse(body.text);
  } catch {
    return jsonResponse({ error: "La información enviada no es válida." }, 400);
  }

  const parsed = parseSubmission(submitted);
  if (parsed.kind === "invalid") {
    return jsonResponse({ error: "Revisa los campos obligatorios e intenta nuevamente." }, 400);
  }
  if (parsed.kind === "honeypot") return jsonResponse({ ok: true });

  const delivery = await deliverContact(parsed.payload);
  if (!delivery.ok) {
    return jsonResponse({ error: "No fue posible entregar el mensaje en este momento." }, delivery.status);
  }

  return jsonResponse({ ok: true });
}

function methodNotAllowed() {
  return jsonResponse({ error: "Método no permitido." }, 405, { Allow: "POST" });
}

export const GET = methodNotAllowed;
export const PUT = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const OPTIONS = methodNotAllowed;
export const HEAD = methodNotAllowed;
