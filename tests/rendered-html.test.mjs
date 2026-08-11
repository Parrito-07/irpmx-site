import assert from "node:assert/strict";
import test from "node:test";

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
  assert.match(html, /Nuestros servicios/i);
  assert.match(html, /DJI Matrice 400/i);
  assert.doesNotMatch(html, /Your site is taking shape|Building your site/i);
});

test("server-renders the publications page shell", async () => {
  const response = await render("/publicaciones");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Publicaciones/i);
  assert.match(html, /facebook\.com\/IRPmex/i);
  assert.match(html, /Noticias, proyectos y novedades/i);
});

test("facebook API reports missing secret clearly", async () => {
  const worker = await loadWorker();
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

  assert.equal(response.status, 500);
  const payload = await response.json();
  assert.match(payload.error, /FACEBOOK_PAGE_ACCESS_TOKEN/);
});
