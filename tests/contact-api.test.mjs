import assert from "node:assert/strict";
import test from "node:test";

const CONTACT_ENV_KEYS = [
  "RESEND_API_KEY",
  "CONTACT_TO_EMAIL",
  "CONTACT_FROM_EMAIL",
  "CONTACT_API_FALLBACK_URL",
];

const validContact = {
  name: "Cliente IRP",
  email: "cliente@example.com",
  phone: "311 243 5500",
  company: "Empresa",
  service: "Topografía",
  message: "Solicito una cotización para mi proyecto.",
  website: "",
};

let workerPromise;

async function loadWorker() {
  workerPromise ??= import(new URL(`../dist/server/index.js?contact-tests=${Date.now()}`, import.meta.url)).then(
    ({ default: worker }) => worker,
  );
  return workerPromise;
}

async function requestContact({
  url = "https://irpmx.com/api/contact",
  method = "POST",
  body = JSON.stringify(validContact),
  contentType = "application/json",
  origin = "https://irpmx.com",
  headers: extraHeaders,
} = {}) {
  const worker = await loadWorker();
  const headers = new Headers(extraHeaders);
  if (contentType !== null) headers.set("Content-Type", contentType);
  if (origin !== null) headers.set("Origin", origin);

  const init = { method, headers };
  if (method !== "GET" && method !== "HEAD" && body !== undefined) init.body = body;

  return worker.fetch(
    new Request(url, init),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

async function withContactSandbox({ env = {}, fetchImpl } = {}, callback) {
  const savedEnvironment = new Map(
    CONTACT_ENV_KEYS.map((key) => [
      key,
      Object.prototype.hasOwnProperty.call(process.env, key) ? process.env[key] : undefined,
    ]),
  );
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const calls = [];
  const logs = [];

  for (const key of CONTACT_ENV_KEYS) delete process.env[key];
  for (const [key, value] of Object.entries(env)) process.env[key] = value;

  globalThis.fetch = async (...args) => {
    calls.push(args);
    if (!fetchImpl) throw new Error("Unexpected provider request in contact API test");
    return fetchImpl(...args);
  };
  console.error = (...args) => logs.push(args);

  try {
    return await callback({ calls, logs });
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
    for (const [key, value] of savedEnvironment) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

async function expectInvalidRequest(options, expectedStatus) {
  await withContactSandbox({}, async ({ calls }) => {
    const response = await requestContact(options);
    assert.equal(response.status, expectedStatus);
    assert.match(response.headers.get("content-type") ?? "", /^application\/json\b/i);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(calls.length, 0);
    const result = await response.json();
    assert.equal(typeof result.error, "string");
  });
}

test("contact API accepts a valid request through Resend", async () => {
  await withContactSandbox(
    {
      env: {
        RESEND_API_KEY: "test-resend-key",
        CONTACT_TO_EMAIL: "contacto@irpmx.com",
        CONTACT_FROM_EMAIL: "IRP Sitio Web <sitio@irpmx.com>",
      },
      fetchImpl: async (input, init) => {
        assert.equal(String(input), "https://api.resend.com/emails");
        assert.equal(init?.method, "POST");
        assert.equal(init?.headers.Authorization, "Bearer test-resend-key");
        assert.equal(init?.redirect, "error");
        assert.ok(init?.signal instanceof AbortSignal);

        const forwarded = JSON.parse(String(init?.body));
        assert.equal(forwarded.reply_to, "cliente@example.com");
        assert.deepEqual(forwarded.to, ["contacto@irpmx.com"]);
        assert.match(forwarded.html, /Cliente IRP/);
        return Response.json({ id: "mock-message" });
      },
    },
    async ({ calls, logs }) => {
      const response = await requestContact({ contentType: "application/json; charset=UTF-8" });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
      assert.equal(calls.length, 1);
      assert.equal(logs.length, 0);
    },
  );
});

test("contact API keeps the explicitly configured legacy provider working", async () => {
  await withContactSandbox(
    {
      env: { CONTACT_API_FALLBACK_URL: "https://legacy.example.test/api/contact" },
      fetchImpl: async (input, init) => {
        assert.equal(String(input), "https://legacy.example.test/api/contact");
        assert.equal(init?.method, "POST");
        assert.equal(init?.headers.Authorization, undefined);
        assert.equal(init?.redirect, "error");
        assert.deepEqual(JSON.parse(String(init?.body)), {
          name: "Cliente IRP",
          email: "cliente@example.com",
          phone: "311 243 5500",
          company: "Empresa",
          service: "Topografía",
          message: "Solicito una cotización para mi proyecto.",
        });
        return Response.json({ ok: true });
      },
    },
    async ({ calls, logs }) => {
      const response = await requestContact({ origin: "https://www.irpmx.com" });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
      assert.equal(calls.length, 1);
      assert.equal(logs.length, 0);
    },
  );
});

test("contact API rejects empty and incomplete bodies", async () => {
  for (const body of ["", "{}"] ) {
    await expectInvalidRequest({ body }, 400);
  }
});

test("contact API rejects malformed JSON", async () => {
  await expectInvalidRequest({ body: '{"name":' }, 400);
});

test("contact API rejects missing or incompatible content types", async () => {
  for (const contentType of [null, "text/plain", "multipart/form-data", "application/xml"]) {
    await expectInvalidRequest({ contentType }, 415);
  }
});

test("contact API rejects declared and streamed bodies over 16 KiB", async () => {
  await expectInvalidRequest(
    { headers: { "Content-Length": "20000" }, body: JSON.stringify(validContact) },
    413,
  );
  await expectInvalidRequest(
    { body: JSON.stringify({ ...validContact, message: "x".repeat(17_000) }) },
    413,
  );
});

test("contact API rejects invalid email addresses", async () => {
  await expectInvalidRequest(
    { body: JSON.stringify({ ...validContact, email: "cliente@@example" }) },
    400,
  );
});

test("contact API rejects fields over their limits instead of truncating them", async () => {
  const invalidPayloads = [
    { ...validContact, name: "n".repeat(121) },
    { ...validContact, phone: "1".repeat(33) },
    { ...validContact, company: "c".repeat(161) },
    { ...validContact, message: "m".repeat(4_001) },
  ];

  for (const payload of invalidPayloads) {
    await expectInvalidRequest({ body: JSON.stringify(payload) }, 400);
  }
});

test("contact API rejects arrays, objects, and non-object JSON values", async () => {
  const invalidBodies = [
    JSON.stringify({ ...validContact, name: ["Cliente"] }),
    JSON.stringify({ ...validContact, message: { text: "Mensaje manipulado" } }),
    JSON.stringify([validContact]),
    "null",
  ];

  for (const body of invalidBodies) await expectInvalidRequest({ body }, 400);
});

test("contact API rejects services outside the form allowlist", async () => {
  await expectInvalidRequest(
    { body: JSON.stringify({ ...validContact, service: "Servicio inventado" }) },
    400,
  );
});

test("contact API rejects explicit unexpected origins", async () => {
  for (const origin of ["https://evil.example", "null", "http://irpmx.com"]) {
    await expectInvalidRequest({ origin }, 403);
  }
});

test("contact API permits legitimate site, absent, and loopback origins", async () => {
  const honeypotBody = JSON.stringify({ website: "filled-by-bot" });
  const cases = [
    { origin: "https://irpmx.com" },
    { origin: "https://www.irpmx.com" },
    { origin: null },
    { origin: "http://localhost:3000", url: "http://localhost/api/contact" },
    { origin: "http://127.0.0.1:4173", url: "http://127.0.0.1/api/contact" },
  ];

  await withContactSandbox({}, async ({ calls }) => {
    for (const options of cases) {
      const response = await requestContact({ ...options, body: honeypotBody });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
    }
    assert.equal(calls.length, 0);
  });
});

test("contact API rejects unsupported methods with Allow POST", async () => {
  await withContactSandbox({}, async ({ calls }) => {
    for (const method of ["GET", "PUT", "DELETE"]) {
      const response = await requestContact({ method, body: method === "GET" ? undefined : "{}" });
      assert.equal(response.status, 405);
      assert.equal(response.headers.get("allow"), "POST");
      assert.match((await response.json()).error, /método no permitido/i);
    }
    assert.equal(calls.length, 0);
  });
});

test("contact API returns a generic error when the provider rejects a request", async () => {
  await withContactSandbox(
    {
      env: { RESEND_API_KEY: "test-resend-key" },
      fetchImpl: async () => new Response("private provider details", { status: 500 }),
    },
    async ({ calls, logs }) => {
      const response = await requestContact();
      const result = await response.json();
      assert.equal(response.status, 502);
      assert.deepEqual(result, { error: "No fue posible entregar el mensaje en este momento." });
      assert.equal(calls.length, 1);

      const serializedLogs = JSON.stringify(logs);
      assert.match(serializedLogs, /resend/);
      assert.match(serializedLogs, /http_error/);
      for (const privateValue of [
        validContact.name,
        validContact.email,
        validContact.phone,
        validContact.message,
        "test-resend-key",
        "private provider details",
      ]) {
        assert.doesNotMatch(serializedLogs, new RegExp(privateValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      }
    },
  );
});

test("contact API aborts a provider request after the timeout", async () => {
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  let observedDelay;

  globalThis.setTimeout = (callback, delay, ...args) => {
    observedDelay = delay;
    queueMicrotask(() => callback(...args));
    return 1;
  };
  globalThis.clearTimeout = () => undefined;

  try {
    await withContactSandbox(
      {
        env: { RESEND_API_KEY: "test-resend-key" },
        fetchImpl: async (_input, init) =>
          new Promise((_resolve, reject) => {
            assert.ok(init?.signal instanceof AbortSignal);
            init.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), {
              once: true,
            });
          }),
      },
      async ({ calls, logs }) => {
        const response = await requestContact();
        assert.equal(response.status, 504);
        assert.equal(observedDelay, 8_000);
        assert.equal(calls.length, 1);
        assert.match(JSON.stringify(logs), /timeout/);
      },
    );
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }
});

test("contact API fails closed when no delivery provider is configured", async () => {
  await withContactSandbox({}, async ({ calls, logs }) => {
    const response = await requestContact();
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      error: "No fue posible entregar el mensaje en este momento.",
    });
    assert.equal(calls.length, 0);
    assert.match(JSON.stringify(logs), /not_configured/);
  });
});

test("contact API never fails over from Resend to the legacy provider", async () => {
  await withContactSandbox(
    {
      env: {
        RESEND_API_KEY: "test-resend-key",
        CONTACT_API_FALLBACK_URL: "https://legacy.example.test/api/contact",
      },
      fetchImpl: async () => new Response("upstream failed", { status: 503 }),
    },
    async ({ calls, logs }) => {
      const response = await requestContact();
      assert.equal(response.status, 502);
      assert.equal(calls.length, 1);
      assert.equal(String(calls[0][0]), "https://api.resend.com/emails");

      const serializedLogs = JSON.stringify(logs);
      assert.doesNotMatch(serializedLogs, /legacy\.example\.test/);
      assert.doesNotMatch(serializedLogs, /cliente@example\.com/);
    },
  );
});

test("contact API honeypot does not call a delivery provider", async () => {
  await withContactSandbox(
    { env: { RESEND_API_KEY: "test-resend-key" } },
    async ({ calls, logs }) => {
      const response = await requestContact({ body: JSON.stringify({ website: "https://spam.example" }) });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
      assert.equal(calls.length, 0);
      assert.equal(logs.length, 0);
    },
  );
});
