import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import {
  classifyFacebookProject,
  getFacebookPostUrl,
  getFacebookProjectLocation,
  isFacebookProject,
} from "../app/lib/facebook.ts";
import { getHorizontalSwipeDirection } from "../app/lib/gesture.ts";

async function loadWorker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${Math.random()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker;
}

async function render(path = "/") {
  const worker = await loadWorker();
  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
      IMAGES: {
        input() {
          return {
            transform() {
              return {
                async output() {
                  return { response: () => new Response("Not found", { status: 404 }) };
                },
              };
            },
          };
        },
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the IRP home page", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /IRP - Topografía, Ingeniería Estructural y Proyectos Arquitectónicos/i);
  assert.match(html, /Ingeniería de precisión/i);
  assert.match(html, /Diseñado con precisión/i);
  assert.match(html, /Áreas de especialidad/i);
  assert.match(html, /home-hero-logo-source/i);
  assert.match(html, /assets\/irp-brand\/logos\/logo-color\.png/i);
  assert.match(html, /Controles del carrusel/i);
  assert.doesNotMatch(html, /<h1[^>]*>\s*IRP\s*<\/h1>/i);
  assert.match(html, /Nuestros servicios/i);
  assert.match(html, /DJI Matrice 400/i);
  assert.doesNotMatch(html, /Your site is taking shape|Building your site/i);
});

test("recognizes intentional horizontal hero swipes without blocking vertical scrolling", () => {
  assert.equal(getHorizontalSwipeDirection(-92, 14), "next");
  assert.equal(getHorizontalSwipeDirection(88, -12), "previous");
  assert.equal(getHorizontalSwipeDirection(30, 3), null);
  assert.equal(getHorizontalSwipeDirection(62, 74), null);
});

test("server-renders the publications page shell", async () => {
  const response = await render("/publicaciones");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Publicaciones/i);
  assert.match(html, /facebook\.com\/IRPmex/i);
  assert.match(html, /Noticias, proyectos y novedades/i);
});

test("preserves the migrated content baseline across every public page", async () => {
  const pages = [
    [
      "/servicios",
      [
        /Servicios de ingeniería de alto nivel/i,
        /Topografía con drones y LiDAR/i,
        /Nube de puntos 3D/i,
        /Nuestro proceso de trabajo/i,
      ],
    ],
    [
      "/proyectos",
      [
        /Más de 350 proyectos completados/i,
        /Fraccionamiento Paraíso 2/i,
        /Programa de Vivienda Nueva CONAVI/i,
        /Programa de Mejora Urbana CONAVI/i,
      ],
    ],
    [
      "/nosotros",
      [
        /Construyendo el futuro de México/i,
        /15\+/i,
        /Trabajo en equipo/i,
        /Reconocimientos y afiliaciones/i,
        /Arq\. Noelia Ghyslem/i,
      ],
    ],
    [
      "/contacto",
      [
        /Envíanos un mensaje/i,
        /Campos obligatorios/i,
        /Necesitas atención inmediata/i,
        /Tiempo promedio de respuesta/i,
        /Preguntas frecuentes/i,
      ],
    ],
    ["/privacidad", [/Aviso de privacidad/i, /No vendemos datos personales/i, /contacto@irpmx\.com/i]],
    ["/terminos", [/Términos y condiciones/i, /Cotizaciones y alcances/i, /Propiedad intelectual/i]],
  ];

  for (const [path, expectedContent] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, `${path} debe responder correctamente`);
    const html = await response.text();
    for (const expected of expectedContent) assert.match(html, expected);
  }
});

test("bundles Lora as the global local font", async () => {
  const cssDirectory = new URL("../dist/client/_next/static/css/", import.meta.url);
  const cssFiles = (await readdir(cssDirectory)).filter((file) => file.endsWith(".css"));
  const css = (await Promise.all(cssFiles.map((file) => readFile(new URL(file, cssDirectory), "utf8")))).join("\n");
  assert.match(css, /font-family:Lora Variable/i);
  assert.match(css, /--font-body:"Lora Variable"/i);

  const mediaDirectory = new URL("../dist/client/_next/static/media/", import.meta.url);
  const mediaFiles = await readdir(mediaDirectory);
  assert.ok(mediaFiles.some((file) => /^lora-latin-wght-normal\..+\.woff2$/i.test(file)));
});

test("uses the official IRP logos, service icons, and palette", async () => {
  const brandFiles = [
    "../public/assets/irp-brand/logos/logo-color.png",
    "../public/assets/irp-brand/logos/logo-white.png",
    "../public/assets/irp-brand/logos/favicon.ico",
    "../public/assets/irp-brand/icons/topografia-primary.png",
    "../public/assets/irp-brand/icons/ingenieria-primary.png",
    "../public/assets/irp-brand/icons/arquitectura-primary.png",
    "../public/assets/irp-brand/icons/hidrologia-primary.png",
  ];

  for (const file of brandFiles) {
    const asset = await readFile(new URL(file, import.meta.url));
    assert.ok(asset.length > 1000, `${file} debe contener el recurso oficial`);
  }

  const sourceCss = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(sourceCss, /--primary:\s*#1c3144/i);
  assert.match(sourceCss, /--secondary:\s*#d93838/i);
  assert.match(sourceCss, /--muted:\s*#646568/i);
  assert.match(sourceCss, /--highlight:\s*#fbb61e/i);

  const response = await render("/");
  const html = await response.text();
  assert.match(html, /assets\/irp-brand\/logos\/logo-color\.png/i);
  assert.match(html, /assets\/irp-brand\/icons\/topografia-white\.png/i);
});

test("facebook API proxies the fallback feed when token is absent", async () => {
  const worker = await loadWorker();
  const originalFetch = globalThis.fetch;
  process.env.FACEBOOK_API_FALLBACK_URL = "https://example.test/facebook/posts";
  delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("https://example.test/facebook/posts")) {
      assert.match(url, /limit=1/);
      return Response.json({
        posts: [
          {
            id: "110943617435293_123",
            message: "Publicación de prueba",
            permalink_url: "https://www.facebook.com/IRPmex/posts/123",
          },
        ],
        paging: { hasNext: false },
      });
    }
    return originalFetch(input, init);
  };

  try {
    const response = await worker.fetch(
      new Request("http://localhost/api/facebook/posts?limit=1", {
        headers: { accept: "application/json" },
      }),
      {
        ASSETS: {
          fetch: async () => new Response("Not found", { status: 404 }),
        },
      },
      {
        waitUntil() {},
        passThroughOnException() {},
      },
    );

    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.posts[0].message, "Publicación de prueba");
    assert.equal(
      payload.posts[0].facebook_url,
      "https://www.facebook.com/story.php?story_fbid=123&id=110943617435293",
    );
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.FACEBOOK_API_FALLBACK_URL;
  }
});

test("classifies only concrete Facebook work as projects", () => {
  const sanBlas = {
    id: "page_1",
    message:
      "En el municipio de San Blas, Nayarit, realizamos un levantamiento topográfico integral para un futuro panteón ejidal.",
  };
  const elTigre = { id: "page_2", message: "Análisis estructural El Tigre." };
  const commercial = {
    id: "page_3",
    message: "Geometría de estructura metálica para locales comerciales en Puerto Vallarta.",
  };

  assert.equal(isFacebookProject(sanBlas), true);
  assert.deepEqual(classifyFacebookProject(sanBlas), ["Topografía"]);
  assert.equal(getFacebookProjectLocation(sanBlas), "San Blas, Nayarit");
  assert.equal(isFacebookProject(elTigre), true);
  assert.deepEqual(classifyFacebookProject(elTigre), ["Estructural"]);
  assert.deepEqual(classifyFacebookProject(commercial), ["Estructural"]);
  assert.equal(isFacebookProject({ id: "page_4", message: "La tecnología es importante para cada proyecto." }), false);
  assert.equal(isFacebookProject({ id: "page_5", message: "El geoide terrestre y la gravedad." }), false);
});

test("creates mobile-safe Facebook links while preserving video links", () => {
  assert.equal(
    getFacebookPostUrl({ id: "110943617435293_987", permalink_url: "https://facebook.com/IRPmex/posts/987" }),
    "https://www.facebook.com/story.php?story_fbid=987&id=110943617435293",
  );
  assert.equal(
    getFacebookPostUrl({ id: "110943617435293_654", permalink_url: "https://facebook.com/IRPmex/videos/654" }),
    "https://facebook.com/IRPmex/videos/654",
  );
});

test("contact API validates and forwards a complete request", async () => {
  const worker = await loadWorker();
  const originalFetch = globalThis.fetch;
  process.env.CONTACT_API_FALLBACK_URL = "https://example.test/contact";
  delete process.env.RESEND_API_KEY;
  let forwarded;

  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === "https://example.test/contact") {
      forwarded = JSON.parse(String(init?.body));
      return Response.json({ ok: true });
    }
    return originalFetch(input, init);
  };

  try {
    const response = await worker.fetch(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Cliente IRP",
          email: "cliente@example.com",
          phone: "3112435500",
          company: "Empresa",
          service: "Topografía",
          message: "Solicito una cotización.",
        }),
      }),
      { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
      { waitUntil() {}, passThroughOnException() {} },
    );

    assert.equal(response.status, 200);
    assert.equal(forwarded.email, "cliente@example.com");
    assert.equal(forwarded.service, "Topografía");
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.CONTACT_API_FALLBACK_URL;
  }
});

test("ships preview SEO, social, and discovery assets", async () => {
  const assets = [
    ["../public/favicon.ico", 1000],
    ["../public/og.png", 100000],
    ["../public/robots.txt", 20],
    ["../public/sitemap.xml", 200],
  ];
  for (const [file, minimumSize] of assets) {
    const content = await readFile(new URL(file, import.meta.url));
    assert.ok(content.length > minimumSize, `${file} debe estar listo para publicación`);
  }

  const robots = await readFile(new URL("../public/robots.txt", import.meta.url), "utf8");
  assert.match(robots, /Disallow:\s*\//i);
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(layout, /localhost:3000/i);
  assert.match(layout, /\/og\.png/i);
});
