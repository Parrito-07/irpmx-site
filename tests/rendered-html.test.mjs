import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import {
  classifyFacebookProject,
  getFacebookEquipmentTags,
  getFacebookPostUrl,
  getFacebookPostPreview,
  getFacebookProjectLocation,
  getPostImages,
  isFacebookProject,
} from "../app/lib/facebook.ts";
import { normalizeFacebookPost } from "../app/api/facebook/posts/privacy.ts";
import { getHorizontalSwipeDirection } from "../app/lib/gesture.ts";
import { heroPlaybackReducer, initialHeroPlayback } from "../app/lib/hero-playback.ts";
import { pointerOrientation, orientationFrame, orientationSamples, trackingGrid, dampOrientation, restOrientation, windowPosition, cameraCalibration } from "../app/lab/m400-l3/tracking.ts";
import { PoseFrameBank } from "../app/lab/m400-l3/frame-bank.ts";

const selectHeroSlide = (state, index) => heroPlaybackReducer(state, { type: "select", index, count: 4 });
const toggleHero = (state) => heroPlaybackReducer(state, { type: "toggle" });
const setEntryPolicy = (state, index) => heroPlaybackReducer(state, { type: "policy", index });

test("ships bounded prerendered lab media without distributing 3D geometry", async () => {
  const assetDirectory = new URL("../public/assets/lab/m400-l3/", import.meta.url);
  const names = await readdir(assetDirectory);
  assert.ok(!names.some((name) => /\.(blend|glb|gltf|obj|fbx|stp|step)$/i.test(name)));
  const poster = await readFile(new URL("m400-l3-neutral.webp", assetDirectory));
  assert.equal(poster.subarray(8, 12).toString(), "WEBP");
  const rows = await readdir(new URL("poses-v4/", assetDirectory));
  assert.equal(rows.length, trackingGrid.rows);
  let total = 0;
  for (let row = 0; row < trackingGrid.rows; row++) {
    const strip = await readFile(new URL(`poses-v4/row-${String(row).padStart(2, "0")}.webp`, assetDirectory));
    assert.equal(strip.subarray(8, 12).toString(), "WEBP");
    total += strip.length;
  }
  assert.ok(total > 10000 && total <= 5000000);
  const fields = await readdir(new URL("alignment-v5/", assetDirectory));
  assert.equal(fields.length, trackingGrid.rows);
  let alignmentBytes = 0;
  for (let row = 0; row < trackingGrid.rows; row++) {
    const field = await readFile(new URL(`alignment-v5/row-${String(row).padStart(2, "0")}.webp`, assetDirectory));
    assert.equal(field.subarray(8, 12).toString(), "WEBP");
    alignmentBytes += field.length;
  }
  assert.ok(alignmentBytes > 1000 && alignmentBytes <= 2500000, "alignment fields remain compact raster assets");
  assert.ok(poster.length <= 350 * 1024);
});

test("aims the large window at the cursor instead of assigning downward pitch to the page centre", () => {
  const centre = pointerOrientation(.5, .5);
  assert.ok(centre.pitch > 0 && centre.pitch < 10);
  assert.ok(centre.yaw > 10 && centre.yaw < 20);
  assert.equal(pointerOrientation(.5, 1, 1).pitch, 90);
  assert.ok(pointerOrientation(.5, .85).pitch < 40, "ordinary lower points must not trigger the ground scan");
  assert.equal(orientationFrame({ pitch: 0, yaw: 0 }), 206);
  assert.equal(orientationFrame({ pitch: 90, yaw: 72 }), 974);
  assert.deepEqual(windowPosition({ pitch: 0, yaw: 0 }), [0, -.0925, -.115]);
  for (const x of [.035, .2, .5, .8, .965]) for (const y of [.15, .3, .5, .7, .85]) {
    const pose = pointerOrientation(x, y), centre = windowPosition(pose), rad = Math.PI / 180;
    assert.ok(pose.pitch >= -24 && pose.pitch <= 90 && pose.yaw >= -24 && pose.yaw <= 72);
    const dx = (x - cameraCalibration.window[0]) * 2.13, dy = (cameraCalibration.window[1] - y) * 2.13 * 9 / 16;
    const target = [0, -.0925, -.115].map((v, i) => v + cameraCalibration.right[i] * dx + cameraCalibration.up[i] * dy + cameraCalibration.towardCamera[i] - centre[i]);
    const length = Math.hypot(...target), p = pose.pitch * rad, a = pose.yaw * rad;
    const normal = [Math.sin(a) * Math.cos(p), -Math.cos(a) * Math.cos(p), -Math.sin(p)];
    const cosine = normal.reduce((sum, v, i) => sum + v * target[i] / length, 0);
    assert.ok(Math.acos(Math.min(1, cosine)) / rad < .01, "optical normal must point at the projected cursor");
  }
});

test("critical damping follows promptly with continuous velocity and equal wall-clock response", () => {
  let current = { pose: { ...restOrientation }, velocity: { pitch: 0, yaw: 0 } };
  for (let i = 0; i < 100; i++) {
    current = dampOrientation(current, { pitch: 90, yaw: -24 }, 16);
    assert.ok(current.pose.pitch >= 0 && current.pose.pitch <= 90);
    assert.ok(current.pose.yaw >= -24 && current.pose.yaw <= restOrientation.yaw);
  }
  assert.ok(current.pose.pitch > 89.99);
  const responses = [20, 30, 60].map(fps => {
    let motion = { pose: { pitch: 0, yaw: 0 }, velocity: { pitch: 0, yaw: 0 } };
    for (let i = 0; i < fps / 2; i++) motion = dampOrientation(motion, { pitch: 50, yaw: 60 }, 1000 / fps);
    return motion;
  });
  for (const response of responses) assert.ok(Math.abs(response.pose.pitch - responses[0].pose.pitch) < 1e-8);
});

test("pose blending reconstructs continuous independent axes across every cell boundary", () => {
  for (let pitch = -24; pitch <= 90; pitch += .37) {
    for (let yaw = -24; yaw <= 72; yaw += .43) {
      const samples = orientationSamples({ pitch, yaw });
      assert.ok(samples.length >= 1 && samples.length <= 4);
      assert.ok(Math.abs(samples.reduce((sum, s) => sum + s.weight, 0) - 1) < 1e-6);
      assert.ok(Math.abs(samples.reduce((sum, s) => sum + s.weight * (-24 + s.row * 3), 0) - pitch) < 1e-5);
      assert.ok(Math.abs(samples.reduce((sum, s) => sum + s.weight * (-24 + s.column * 4), 0) - yaw) < 1e-5);
    }
  }
  assert.deepEqual(orientationSamples({ pitch: 90, yaw: 72 }), [{ row: 38, column: 24, weight: 1 }]);
});

test("pose cache bounds decoded memory and closes images including late decodes after disposal", async () => {
  const originalFetch = globalThis.fetch;
  const originalDecode = globalThis.createImageBitmap;
  let closed = 0, fetched = 0, finishDecode;
  globalThis.fetch = async () => { fetched++; return { ok: true, blob: async () => new Blob() }; };
  globalThis.createImageBitmap = async () => ({ width: 6800, height: 264, close() { closed++; } });
  const bank = new PoseFrameBank();
  try {
    const pending = bank.ensure([8]);
    assert.equal(fetched, 0, "inactive bank must not start downloads");
    bank.setRunning(true);
    await pending;
    await bank.ensure([8]);
    assert.equal(fetched, 1, "same row shares the compressed asset");
    for (let row = 9; row < 20; row++) await bank.ensure([row]);
    assert.equal(bank.decodedRows, 4);
    assert.equal(closed, 8);
    globalThis.createImageBitmap = () => new Promise(resolve => { finishDecode = resolve; });
    const late = bank.ensure([25]);
    while (!finishDecode) await new Promise(resolve => setImmediate(resolve));
    bank.dispose();
    finishDecode({ width: 6800, height: 264, close() { closed++; } });
    await late;
    assert.equal(bank.decodedRows, 0);
    assert.equal(closed, 13);
    await assert.rejects(bank.ensure([0]), { name: "AbortError" });
  } finally {
    bank.dispose(); globalThis.fetch = originalFetch; globalThis.createImageBitmap = originalDecode;
  }
});

test("aligned pose cache decodes fields as data and closes both resources on eviction", async () => {
  const originalFetch = globalThis.fetch, originalDecode = globalThis.createImageBitmap;
  let fetched = 0, closed = 0;
  const options = [];
  globalThis.fetch = async url => {
    fetched++;
    return { ok: true, blob: async () => new Blob([String(url)]) };
  };
  globalThis.createImageBitmap = async (blob, decodeOptions) => {
    const flow = (await blob.text()).includes("alignment-v5");
    if (flow) options.push(decodeOptions);
    return { width: flow ? 1700 : 6800, height: flow ? 66 : 264, close() { closed++; } };
  };
  const bank = new PoseFrameBank(true);
  try {
    bank.setRunning(true);
    await bank.ensure([10, 11]);
    const first = bank.getAligned(10);
    assert.ok(first?.image && first?.flow);
    assert.equal(bank.getAligned(10), first, "stable row identity avoids needless GPU uploads");
    await bank.ensure([10]);
    assert.equal(fetched, 4);
    for (let row = 12; row < 17; row++) await bank.ensure([row]);
    assert.equal(bank.decodedRows, 4);
    assert.equal(closed, 6);
    assert.ok(options.every(value => value.premultiplyAlpha === "none" && value.colorSpaceConversion === "none"));
    bank.dispose();
    assert.equal(closed, 14);
  } finally { bank.dispose(); globalThis.fetch = originalFetch; globalThis.createImageBitmap = originalDecode; }
});

test("a failed alignment decode releases its color partner and never exposes an incomplete row", async () => {
  const originalFetch = globalThis.fetch, originalDecode = globalThis.createImageBitmap;
  let closed = 0;
  globalThis.fetch = async url => ({ ok: true, blob: async () => new Blob([String(url)]) });
  globalThis.createImageBitmap = async blob => {
    if ((await blob.text()).includes("alignment-v5")) throw new Error("Invalid field");
    return { width: 6800, height: 264, close() { closed++; } };
  };
  const bank = new PoseFrameBank(true);
  try {
    bank.setRunning(true);
    await assert.rejects(bank.ensure([11]), /Invalid field/);
    assert.equal(bank.getAligned(11), undefined);
    assert.equal(bank.decodedRows, 0);
    assert.equal(closed, 1);
  } finally { bank.dispose(); globalThis.fetch = originalFetch; globalThis.createImageBitmap = originalDecode; }
});

test("holds every desktop Topografía entry, but Play releases the current visit", () => {
  let state = setEntryPolicy(initialHeroPlayback, 0);
  assert.equal(state.entryHeld, true);
  assert.equal(state.manuallyPaused, false);
  state = toggleHero(state);
  assert.equal(state.entryHeld, false);
  state = selectHeroSlide(state, 0);
  assert.equal(state.entryHeld, false, "hovering or focusing the active slide must not undo Play");
  for (let visit = 0; visit < 2; visit++) {
    for (const next of [1, 2, 3]) {
      state = selectHeroSlide(state, next);
      assert.equal(state.entryHeld, false);
    }
    state = selectHeroSlide(state, 4);
    assert.equal(state.activeIndex, 0);
    assert.equal(state.entryHeld, true, "automatic wraparound must establish a fresh hold");
    state = toggleHero(state);
  }
});

test("desktop selection releases only the automatic hold and preserves manual pause", () => {
  let state = selectHeroSlide(setEntryPolicy(initialHeroPlayback, 0), 2);
  assert.equal(state.entryHeld, false);
  state = toggleHero(state);
  assert.equal(state.manuallyPaused, true);
  state = selectHeroSlide(state, 0);
  assert.equal(state.entryHeld, true);
  assert.equal(state.manuallyPaused, true);
  state = selectHeroSlide(state, 1);
  assert.equal(state.entryHeld, false);
  assert.equal(state.manuallyPaused, true);
  state = toggleHero(state);
  assert.equal(state.manuallyPaused, false);
});

test("device-policy changes retain the current slide and manual pause", () => {
  let state = setEntryPolicy(initialHeroPlayback, 0);
  state = setEntryPolicy(state, null);
  assert.equal(state.entryHeld, false);
  state = selectHeroSlide(state, 2);
  state = toggleHero(state);
  state = setEntryPolicy(state, 0);
  assert.equal(state.activeIndex, 2);
  assert.equal(state.entryHeld, false);
  assert.equal(state.manuallyPaused, true);
  state = selectHeroSlide(state, 0);
  state = setEntryPolicy(state, null);
  assert.equal(state.entryHeld, false);
  assert.equal(state.manuallyPaused, true);
  state = setEntryPolicy(state, 0);
  assert.equal(state.entryHeld, true);
});

test("the default home and touch policy never add an automatic hold", () => {
  let state = initialHeroPlayback;
  for (const index of [1, 2, 3, 4, -1, 0]) {
    state = selectHeroSlide(state, index);
    assert.equal(state.entryHeld, false);
  }
  state = toggleHero(state);
  assert.equal(state.manuallyPaused, true);
  state = toggleHero(state);
  assert.equal(state.manuallyPaused, false);
});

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

function getMetaContent(html, attribute, value) {
  const escapedValue = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tag = html.match(new RegExp(`<meta\\s+[^>]*${attribute}=["']${escapedValue}["'][^>]*>`, "i"))?.[0];
  return tag?.match(/content=["']([^"']*)["']/i)?.[1];
}

function getCanonical(html) {
  const tag = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i)?.[0];
  return tag?.match(/href=["']([^"']*)["']/i)?.[1];
}

test("server-renders the IRP home page", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /IRP \| Topografía LiDAR, Ingeniería y Arquitectura/i);
  assert.match(html, /Ingeniería de precisión/i);
  assert.match(html, /Topografía LiDAR e ingeniería para decisiones de proyecto/i);
  assert.match(html, /Diseñado con precisión/i);
  assert.match(html, /Áreas de especialidad/i);
  assert.match(html, /home-hero-logo-source/i);
  assert.match(html, /home-hero-logo-static[^>]+assets\/irp-brand\/logos\/logo-white\.png/i);
  assert.match(html, /Controles del carrusel/i);
  assert.doesNotMatch(html, /<h1[^>]*>\s*IRP\s*<\/h1>/i);
  assert.match(html, /Especialidades coordinadas/i);
  assert.match(html, /Evidencia de proyecto/i);
  assert.match(html, /Del levantamiento a un entregable que se puede revisar/i);
  assert.match(html, /Paraíso 2 · Seguimiento topográfico con LiDAR/i);
  assert.equal((html.match(/<h1\b/gi) ?? []).length, 1);
  assert.match(html, /Saltar al contenido/i);
  assert.match(html, /DJI Matrice 400/i);
  assert.match(html, /D-RTK 3/i);
  assert.match(html, /aerial-coast-estuary\.webp/i);
  assert.doesNotMatch(html, /Casos técnicos curados|Municipios publicados/i);
  assert.doesNotMatch(html, /Estación Total|teodolito|total station/i);
  assert.doesNotMatch(html, /Your site is taking shape|Building your site/i);
});

test("the isolated M400 L3 lab has its own SEO and leaves the home and shared sections intact", async () => {
  const homeResponse = await render("/");
  const labResponse = await render("/lab/m400-l3");
  assert.equal(labResponse.status, 200);
  const homeHtml = await homeResponse.text();
  const labHtml = await labResponse.text();
  const robots = getMetaContent(labHtml, "name", "robots");
  assert.match(robots, /noindex/i);
  assert.match(robots, /nofollow/i);
  assert.match(getCanonical(labHtml), /\/lab\/m400-l3$/);
  assert.equal(new URL(getCanonical(homeHtml)).href, "https://irpmx.com/");
  assert.match(labHtml, /assets\/lab\/m400-l3\/m400-l3-2400\.webp/);
  assert.match(labHtml, /data-m400-l3-status="static-photo"/);
  assert.doesNotMatch(labHtml, /<video\b/i, "server HTML must not request video before desktop capability is known");
  assert.doesNotMatch(homeHtml, /assets\/lab\/m400-l3|data-m400-l3-status/);
  assert.doesNotMatch(labHtml, /<a\b[^>]*href=["'][^"']*\/lab\/m400-l3["']/i);
  const tail = (html) => {
    const start = html.indexOf('<section class="section">');
    const end = html.indexOf("</footer>", start);
    assert.ok(start > 0 && end > start);
    return html.slice(start, end);
  };
  assert.equal(tail(labHtml), tail(homeHtml), "all sections and the footer remain identical");
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  assert.doesNotMatch(sitemap, /\/lab\//);
});

test("recognizes intentional horizontal hero swipes without blocking vertical scrolling", () => {
  assert.equal(getHorizontalSwipeDirection(-92, 14), "next");
  assert.equal(getHorizontalSwipeDirection(88, -12), "previous");
  assert.equal(getHorizontalSwipeDirection(30, 3), null);
  assert.equal(getHorizontalSwipeDirection(62, 74), null);
});

test("deduplicates Facebook images when CDN signatures differ", () => {
  const primary =
    "https://scontent-lax3-2.xx.fbcdn.net/v/t39.30808-6/752178093_1041829508211882_7511128983904856585_n.jpg?stp=p720x720&oh=primary";
  const signedDuplicate =
    "https://scontent-lax3-2.xx.fbcdn.net/v/t39.30808-6/752178093_1041829508211882_7511128983904856585_n.jpg?stp=p720x720&oh=attachment";
  const second =
    "https://scontent-lax3-2.xx.fbcdn.net/v/t39.30808-6/744862960_1035541622174004_3225273830329476647_n.jpg?oh=second";
  const sharedPrimary =
    "https://external-lax3-2.xx.fbcdn.net/emg1/v/t13/7816571542510201037?url=https%3A%2F%2Firpmx.com%2Fog.png&oh=primary";
  const sharedDuplicate =
    "https://external-lax3-2.xx.fbcdn.net/emg1/v/t13/7816571542510201037?url=https%3A%2F%2Firpmx.com%2Fog.png&oh=attachment";

  assert.deepEqual(
    getPostImages({
      id: "single-photo",
      full_picture: primary,
      attachments: { data: [{ type: "photo", media: { image: { src: signedDuplicate } } }] },
    }),
    [primary],
  );

  assert.deepEqual(
    getPostImages({
      id: "album",
      attachments: {
        data: [
          {
            type: "album",
            media: { image: { src: primary } },
            subattachments: {
              data: [
                { type: "photo", media: { image: { src: signedDuplicate } } },
                { type: "photo", media: { image: { src: second } } },
              ],
            },
          },
        ],
      },
    }),
    [signedDuplicate, second],
  );

  assert.deepEqual(
    getPostImages({
      id: "shared-link",
      full_picture: sharedPrimary,
      attachments: { data: [{ type: "share", media: { image: { src: sharedDuplicate } } }] },
    }),
    [sharedPrimary],
  );

  assert.deepEqual(getPostImages({ id: "fallback", full_picture: primary }), [primary]);
  assert.deepEqual(
    getPostImages({
      id: "non-facebook-query-images",
      attachments: {
        data: [
          { type: "photo", media: { image: { src: "https://example.test/image?id=first" } } },
          { type: "photo", media: { image: { src: "https://example.test/image?id=second" } } },
        ],
      },
    }),
    ["https://example.test/image?id=first", "https://example.test/image?id=second"],
  );
});

test("builds compact previews only for long Facebook text", () => {
  assert.deepEqual(getFacebookPostPreview(undefined, "Texto corto", "Resumen"), {
    text: "Texto corto",
    preview: "Texto corto",
    isTruncated: false,
  });

  const longText = "Proyecto topográfico ".repeat(20).trim();
  const result = getFacebookPostPreview(undefined, longText, "Resumen");
  assert.equal(result.text, longText);
  assert.equal(result.isTruncated, true);
  assert.equal(Array.from(result.preview).length, 188);
  assert.match(result.preview, /…$/);
});

test("server-renders the publications page shell", async () => {
  const response = await render("/publicaciones");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Campo, obra y tecnología/i);
  assert.match(html, /facebook\.com\/IRPmex/i);
  assert.match(html, /Avances, procesos y aprendizajes del equipo IRP/i);
  assert.doesNotMatch(html, /revisión de privacidad|sin nombres de clientes|puede tardar algunos minutos/i);
});

test("autoplays Facebook videos muted while they are near the viewport", async () => {
  const source = await readFile(new URL("../app/components/FacebookMedia.tsx", import.meta.url), "utf8");
  const videoElement = source.match(/<video[\s\S]*?\/>/)?.[0];

  assert.ok(videoElement, "FacebookMedia debe conservar el elemento de video");
  assert.match(videoElement, /\bautoPlay\b/);
  assert.match(videoElement, /\bmuted\b/);
  assert.match(videoElement, /\bloop\b/);
  assert.match(videoElement, /\bplaysInline\b/);
  assert.match(source, /IntersectionObserver/);
  assert.match(source, /media\.play\(\)/);
  assert.match(source, /media\.pause\(\)/);
});

test("keeps publication cards compact until the visitor expands them", async () => {
  const [source, css] = await Promise.all([
    readFile(new URL("../app/components/PublicationGrid.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(source, /aria-expanded=\{expanded\}/);
  assert.match(source, /aria-controls=\{expandableId\}/);
  assert.match(source, /Ver menos/);
  assert.match(source, /Ver más/);
  assert.match(source, /hidden=\{!expanded\}/);
  assert.match(source, /getFacebookPostPreview/);
  assert.match(css, /\.post-expandable-content\[hidden\]\s*\{[\s\S]*?display:\s*none/i);
  assert.match(css, /\.post-body \.post-preview,[\s\S]*?\.project-card-body \.project-preview\s*\{[\s\S]*?-webkit-line-clamp:\s*4/i);
  assert.match(css, /\.post-grid\s*\{[\s\S]*?align-items:\s*start/i);
});

test("keeps long Facebook project cards compact until the visitor expands them", async () => {
  const [source, css] = await Promise.all([
    readFile(new URL("../app/components/ProjectGallery.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(source, /function FacebookProjectDetails/);
  assert.match(source, /getFacebookPostPreview/);
  assert.match(source, /if \(!isTruncated\) return fullContent/);
  assert.match(source, /aria-expanded=\{expanded\}/);
  assert.match(source, /aria-controls=\{expandableId\}/);
  assert.match(source, /hidden=\{!expanded\}/);
  assert.match(source, /Ver menos/);
  assert.match(source, /Ver más/);
  assert.match(css, /\.project-card-body \.project-tags\s*\{[\s\S]*?margin-top:\s*0/i);
  assert.match(css, /\.project-gallery \.project-grid\s*\{[\s\S]*?align-items:\s*start/i);
});

test("preserves the migrated content baseline across every public page", async () => {
  const pages = [
    [
      "/servicios",
      [
        /Servicios técnicos para cada etapa del proyecto/i,
        /Topografía aérea y LiDAR/i,
        /Nubes de puntos 3D/i,
        /Del alcance a la entrega/i,
        /Estación Multifuncional DJI D-RTK 3/i,
      ],
    ],
    [
      "/proyectos",
      [
        /Ingeniería aplicada en campo y gabinete/i,
        /modelos, planos y decisiones técnicas/i,
        /Paraíso 2 · Seguimiento topográfico con LiDAR/i,
        /Modelo digital de elevación generado a partir de captura con Zenmuse L3/i,
        /Levantamiento LiDAR en vegetación densa/i,
      ],
    ],
    [
      "/nosotros",
      [
        /Ingeniería coordinada desde Puerto Vallarta/i,
        /Práctica multidisciplinaria/i,
        /Trabajo en equipo/i,
        /Herramientas de trabajo/i,
        /Arq\. Noelia Ghyslem/i,
      ],
    ],
    [
      "/contacto",
      [
        /Cuéntanos qué necesitas/i,
        /Campos obligatorios/i,
        /Prefieres escribir por WhatsApp/i,
        /Canal directo de contacto/i,
        /Cobertura de proyectos/i,
        /Compartir ubicación/i,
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

  const projectsResponse = await render("/proyectos");
  const projectsHtml = await projectsResponse.text();
  assert.doesNotMatch(
    projectsHtml,
    /máximo municipio|única excepción|Paraíso 2 · Control topográfico|Diseño estructural para vivienda/i,
  );
});

test("renders route-specific social metadata and structured business data", async () => {
  const pages = [
    ["/servicios", "Servicios | IRP"],
    ["/proyectos", "Proyectos | IRP"],
    ["/nosotros", "Nosotros | IRP"],
    ["/publicaciones", "Publicaciones | IRP"],
    ["/contacto", "Contacto | IRP"],
    ["/privacidad", "Aviso de privacidad | IRP"],
    ["/terminos", "Términos y condiciones | IRP"],
  ];

  for (const [path, socialTitle] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.equal(getCanonical(html), `https://irpmx.com${path}`);
    assert.equal(getMetaContent(html, "property", "og:url"), `https://irpmx.com${path}`);
    assert.equal(getMetaContent(html, "property", "og:title"), socialTitle);
    assert.equal(getMetaContent(html, "name", "twitter:title"), socialTitle);
  }

  const homeResponse = await render("/");
  const homeHtml = await homeResponse.text();
  assert.match(homeHtml, /"@type":"ProfessionalService"/i);
  assert.match(homeHtml, /"email":"contacto@irpmx\.com"/i);
  assert.match(homeHtml, /"addressLocality":"Puerto Vallarta"/i);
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
    "../public/assets/irp/topography-dji-hero.webp",
    "../public/assets/irp/topography-l3-field.webp",
    "../public/assets/irp/aerial-coast-estuary.webp",
    "../public/assets/irp/paraiso2-lidar-dem.webp",
    "../public/assets/irp/airo-assets-images-pages-services-structural-hero.jpg",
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
  assert.match(html, /assets\/irp-brand\/logos\/logo-white\.png/i);
  assert.match(html, /assets\/irp-brand\/icons\/topografia-white\.png/i);

  await assert.rejects(
    readFile(new URL("../public/assets/irp/airo-assets-images-pages-services-topography-hero.jpg", import.meta.url)),
  );
  await assert.rejects(
    readFile(new URL("../public/assets/irp/airo-assets-images-pages-home-features-instant-preview.jpg", import.meta.url)),
  );
});

test("facebook API proxies the fallback feed when token is absent", async () => {
  const originalFetch = globalThis.fetch;
  process.env.FACEBOOK_API_FALLBACK_URL = "https://example.test/facebook/posts";
  delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;

  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("https://example.test/facebook/posts")) {
      assert.match(url, /limit=2/);
      return Response.json({
        posts: [
          {
            id: "110943617435293_123",
            message: "Levantamiento topográfico integral LiDAR para Omni en Singayta.",
            story: "IRP agregó tres fotos nuevas.",
            full_picture: "https://example.test/original-cover.jpg",
            permalink_url: "https://www.facebook.com/IRPmex/posts/123",
            attachments: {
              data: [
                {
                  type: "photo",
                  media: { image: { src: "https://example.test/original-photo.jpg" } },
                },
              ],
            },
          },
          {
            id: "110943617435293_124",
            full_picture: "https://example.test/media-only-cover.jpg",
            permalink_url: "https://www.facebook.com/IRPmex/posts/124",
            attachments: {
              data: [
                {
                  type: "photo",
                  media: { image: { src: "https://example.test/media-only-photo.jpg" } },
                },
              ],
            },
          },
        ],
        paging: { after: "fallback-cursor", hasNext: true },
      });
    }
    return originalFetch(input, init);
  };

  try {
    const worker = await loadWorker();
    const response = await worker.fetch(
      new Request("http://localhost/api/facebook/posts?limit=2", {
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
    assert.equal(payload.posts.length, 2);
    assert.equal(payload.posts[0].message, "Levantamiento topográfico integral LiDAR para Omni en Singayta.");
    assert.equal(payload.posts[0].story, "IRP agregó tres fotos nuevas.");
    assert.equal(payload.posts[0].full_picture, "https://example.test/original-cover.jpg");
    assert.deepEqual(payload.posts[0].attachments, {
      data: [
        {
          type: "photo",
          media: { image: { src: "https://example.test/original-photo.jpg" } },
        },
      ],
    });
    assert.deepEqual(payload.posts[0].project_categories, ["Topografía"]);
    assert.deepEqual(payload.posts[0].public_tags, ["Topografía", "LiDAR"]);
    assert.equal(
      payload.posts[0].facebook_url,
      "https://www.facebook.com/story.php?story_fbid=123&id=110943617435293",
    );
    assert.equal(payload.posts[1].message, undefined);
    assert.equal(payload.posts[1].story, undefined);
    assert.equal(payload.posts[1].full_picture, "https://example.test/media-only-cover.jpg");
    assert.equal(payload.posts[1].attachments.data[0].media.image.src, "https://example.test/media-only-photo.jpg");
    assert.deepEqual(payload.paging, { after: "fallback-cursor", hasNext: true });
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.FACEBOOK_API_FALLBACK_URL;
  }
});

test("facebook API keeps the feed available when the Meta token expires", async () => {
  const originalFetch = globalThis.fetch;
  process.env.FACEBOOK_PAGE_ACCESS_TOKEN = "expired-test-token";
  process.env.FACEBOOK_API_FALLBACK_URL = "https://example.test/facebook/posts";
  let graphCalls = 0;
  let fallbackCalls = 0;

  globalThis.fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("https://graph.facebook.com/")) {
      graphCalls += 1;
      return Response.json(
        {
          error: {
            message: "Error validating access token: Session has expired",
            code: 190,
            error_subcode: 463,
          },
        },
        { status: 400 },
      );
    }
    if (url.startsWith("https://example.test/facebook/posts")) {
      fallbackCalls += 1;
      return Response.json({
        posts: [
          {
            id: "110943617435293_999",
            message: "Levantamiento topográfico con LiDAR para Omni.",
            story: "IRP agregó un video nuevo.",
            full_picture: "https://example.test/fallback-video-cover.jpg",
            attachments: {
              data: [
                {
                  type: "video_inline",
                  media: { source: "https://example.test/fallback-video.mp4" },
                },
              ],
            },
          },
        ],
        paging: { after: "fallback-next", hasNext: true },
      });
    }
    return originalFetch(input);
  };

  try {
    const worker = await loadWorker();
    const response = await worker.fetch(
      new Request("http://localhost/api/facebook/posts?limit=1"),
      { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
      { waitUntil() {}, passThroughOnException() {} },
    );

    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.posts[0].id, "110943617435293_999");
    assert.equal(payload.posts[0].message, "Levantamiento topográfico con LiDAR para Omni.");
    assert.equal(payload.posts[0].story, "IRP agregó un video nuevo.");
    assert.equal(payload.posts[0].full_picture, "https://example.test/fallback-video-cover.jpg");
    assert.equal(payload.posts[0].attachments.data[0].media.source, "https://example.test/fallback-video.mp4");
    assert.deepEqual(payload.paging, { after: "fallback-next", hasNext: true });
    assert.equal(graphCalls, 1);
    assert.equal(fallbackCalls, 1);
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
    delete process.env.FACEBOOK_API_FALLBACK_URL;
  }
});

test("facebook API preserves original Graph text, story, names, locations, and media", async () => {
  const originalFetch = globalThis.fetch;
  process.env.FACEBOOK_PAGE_ACCESS_TOKEN = "active-test-token";
  delete process.env.FACEBOOK_API_FALLBACK_URL;
  let graphCalls = 0;

  globalThis.fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("https://graph.facebook.com/")) {
      graphCalls += 1;
      assert.match(url, /fields=.*message/i);
      assert.match(url, /story/);
      assert.match(url, /full_picture/);
      assert.match(url, /attachments/);
      return Response.json({
        data: [
          {
            id: "110943617435293_777",
            message: "Levantamiento topográfico integral para Omni en Singayta, San Blas, Nayarit.",
            story: "IRP agregó dos fotos nuevas.",
            created_time: "2026-08-14T12:00:00Z",
            full_picture: "https://example.test/graph-cover.jpg",
            permalink_url: "https://www.facebook.com/IRPmex/posts/777",
            attachments: {
              data: [
                {
                  type: "album",
                  subattachments: {
                    data: [
                      { type: "photo", media: { image: { src: "https://example.test/graph-1.jpg" } } },
                      { type: "photo", media: { image: { src: "https://example.test/graph-2.jpg" } } },
                    ],
                  },
                },
              ],
            },
          },
          {
            id: "110943617435293_778",
            full_picture: "https://example.test/graph-media-only.jpg",
            permalink_url: "https://www.facebook.com/IRPmex/posts/778",
            attachments: {
              data: [
                { type: "photo", media: { image: { src: "https://example.test/graph-media-only.jpg" } } },
              ],
            },
          },
        ],
        paging: {
          cursors: { after: "graph-next" },
          next: "https://graph.facebook.com/next-page",
        },
      });
    }
    return originalFetch(input);
  };

  try {
    const worker = await loadWorker();
    const response = await worker.fetch(
      new Request("http://localhost/api/facebook/posts?limit=2"),
      { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
      { waitUntil() {}, passThroughOnException() {} },
    );

    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.posts.length, 2);
    assert.equal(
      payload.posts[0].message,
      "Levantamiento topográfico integral para Omni en Singayta, San Blas, Nayarit.",
    );
    assert.equal(payload.posts[0].story, "IRP agregó dos fotos nuevas.");
    assert.equal(payload.posts[0].full_picture, "https://example.test/graph-cover.jpg");
    assert.equal(payload.posts[0].attachments.data[0].subattachments.data.length, 2);
    assert.equal(payload.posts[0].public_location, "San Blas, Nayarit");
    assert.deepEqual(payload.posts[0].project_categories, ["Topografía"]);
    assert.equal(payload.posts[1].message, undefined);
    assert.equal(payload.posts[1].full_picture, "https://example.test/graph-media-only.jpg");
    assert.deepEqual(payload.paging, { after: "graph-next", hasNext: true });
    assert.equal(graphCalls, 1);
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  }
});

test("classifies only concrete Facebook work as projects", () => {
  const sanBlas = {
    id: "page_1",
    message:
      "En el municipio de San Blas, Nayarit, realizamos un levantamiento topográfico integral para un futuro panteón ejidal.",
  };
  const structural = { id: "page_2", message: "Análisis estructural de elementos de concreto." };
  const commercial = {
    id: "page_3",
    message: "Geometría de estructura metálica para locales comerciales en Puerto Vallarta.",
  };
  const architecture = {
    id: "page_6",
    message: "Proyecto ejecutivo y diseño arquitectónico para vivienda en Tepic.",
  };
  const hydrology = {
    id: "page_7",
    message: "Perfil longitudinal y sección de canal para análisis hidrológico en Xalisco.",
  };
  const equipment = {
    id: "page_8",
    message: "Levantamiento topográfico LiDAR con DJI Matrice 400, Zenmuse L3, DJI D-RTK 3 y Civil 3D.",
  };
  const unclassified = { id: "page_9", message: "Visita de obra para revisión de avances." };

  assert.equal(isFacebookProject(sanBlas), true);
  assert.deepEqual(classifyFacebookProject(sanBlas), ["Topografía"]);
  assert.equal(getFacebookProjectLocation(sanBlas), "San Blas, Nayarit");
  assert.equal(isFacebookProject(structural), true);
  assert.deepEqual(classifyFacebookProject(structural), ["Estructural"]);
  assert.deepEqual(classifyFacebookProject(commercial), ["Estructural"]);
  assert.deepEqual(classifyFacebookProject(architecture), ["Arquitectura"]);
  assert.deepEqual(classifyFacebookProject(hydrology), ["Hidrología"]);
  assert.deepEqual(classifyFacebookProject(unclassified), []);
  assert.deepEqual(getFacebookEquipmentTags(equipment), [
    "Matrice 400",
    "Zenmuse L3",
    "DJI D-RTK 3",
    "GNSS RTK",
    "LiDAR",
    "Civil 3D",
  ]);
  assert.equal(getFacebookProjectLocation(unclassified), "Ubicación no publicada");
  assert.equal(isFacebookProject({ id: "page_4", message: "La tecnología es importante para cada proyecto." }), false);
  assert.equal(isFacebookProject({ id: "page_5", message: "El geoide terrestre y la gravedad." }), false);
});

test("normalizes Facebook updates without removing original content", () => {
  const originalPost = {
    id: "page_10",
    message:
      "Levantamiento topográfico integral LiDAR para Omni en Singayta, municipio de San Blas, Nayarit.",
    story: "IRP agregó nuevas fotos de Omni en Singayta.",
    created_time: "2026-08-13T12:00:00Z",
    full_picture: "https://example.test/original.jpg",
    permalink_url: "https://www.facebook.com/IRPmex/posts/10",
    attachments: {
      data: [
        {
          type: "photo",
          media: { image: { src: "https://example.test/original-attachment.jpg" } },
        },
      ],
    },
  };
  const normalized = normalizeFacebookPost(originalPost);

  assert.equal(normalized.message, originalPost.message);
  assert.equal(normalized.story, originalPost.story);
  assert.equal(normalized.full_picture, originalPost.full_picture);
  assert.equal(normalized.permalink_url, originalPost.permalink_url);
  assert.deepEqual(normalized.attachments, originalPost.attachments);
  assert.match(JSON.stringify(normalized), /Omni/);
  assert.match(JSON.stringify(normalized), /Singayta/);
  assert.equal(normalized.public_location, "San Blas, Nayarit");
  assert.deepEqual(normalized.project_categories, ["Topografía"]);
  assert.deepEqual(normalized.public_tags, ["Topografía", "LiDAR"]);
  assert.equal(normalized.is_project, true);

  const mediaOnly = normalizeFacebookPost({
    id: "page_11",
    full_picture: "https://example.test/media-only.jpg",
    attachments: {
      data: [{ type: "photo", media: { image: { src: "https://example.test/media-only.jpg" } } }],
    },
  });
  assert.equal(mediaOnly.message, undefined);
  assert.equal(mediaOnly.story, undefined);
  assert.equal(mediaOnly.full_picture, "https://example.test/media-only.jpg");
  assert.equal(mediaOnly.attachments.data.length, 1);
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
  assert.match(robots, /^Allow:\s*\/$/im);
  assert.doesNotMatch(robots, /^Disallow:\s*\/$/im);
  assert.match(robots, /^Sitemap:\s*https:\/\/irpmx\.com\/sitemap\.xml$/im);

  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(locations, [
    "https://irpmx.com/",
    "https://irpmx.com/servicios",
    "https://irpmx.com/proyectos",
    "https://irpmx.com/nosotros",
    "https://irpmx.com/publicaciones",
    "https://irpmx.com/contacto",
    "https://irpmx.com/privacidad",
    "https://irpmx.com/terminos",
  ]);
  assert.doesNotMatch(sitemap, /parrito7\.chatgpt\.site/i);

  const siteConfig = await readFile(new URL("../app/site-config.ts", import.meta.url), "utf8");
  assert.match(siteConfig, /https:\/\/irpmx\.com/i);
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(layout, /localhost:3000/i);
  assert.match(layout, /\/og\.png/i);
});
