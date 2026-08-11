export type FacebookImage = {
  src?: string;
};

export type FacebookAttachment = {
  type?: string;
  media?: {
    image?: FacebookImage;
    source?: string;
  };
  subattachments?: {
    data?: FacebookAttachment[];
  };
};

export type FacebookPost = {
  id: string;
  message?: string;
  story?: string;
  created_time?: string;
  full_picture?: string;
  permalink_url?: string;
  facebook_url?: string;
  attachments?: {
    data?: FacebookAttachment[];
  };
};

export type FacebookResponse = {
  posts?: FacebookPost[];
  paging?: { after?: string; hasNext?: boolean };
  error?: string;
};

const NUMERIC_PAGE_ID = "110943617435293";

function normalizedText(value = "") {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function getFacebookPostUrl(post: FacebookPost, numericPageId = NUMERIC_PAGE_ID) {
  const original = post.facebook_url || post.permalink_url;
  if (original?.includes("/reel/") || original?.includes("/videos/")) return original;

  const storyId = post.id.split("_")[1] || post.id;
  return `https://www.facebook.com/story.php?story_fbid=${encodeURIComponent(storyId)}&id=${encodeURIComponent(
    numericPageId,
  )}`;
}

export function getPostImages(post: FacebookPost) {
  const images: string[] = [];

  function visit(items?: FacebookAttachment[]) {
    for (const item of items ?? []) {
      const src = item.media?.image?.src;
      if (src) images.push(src);
      visit(item.subattachments?.data);
    }
  }

  visit(post.attachments?.data);
  const combined = images.length > 1 ? images : [post.full_picture, ...images];
  return Array.from(new Set(combined.filter(Boolean) as string[]));
}

export function getVideoSource(post: FacebookPost) {
  const queue = [...(post.attachments?.data ?? [])];
  while (queue.length) {
    const item = queue.shift();
    if (!item) continue;
    if (item.media?.source && item.type?.toLowerCase().includes("video")) return item.media.source;
    queue.push(...(item.subattachments?.data ?? []));
  }
  return undefined;
}

const excludedProjectPatterns = [
  /actualizo su foto (de perfil|de portada)/,
  /feliz (inicio|arranque|ano|navidad|dia)/,
  /certificacion/,
  /geoide terrestre/,
  /la tierra no es una esfera/,
  /la tecnologia es importante/,
  /expandiendo servicios/,
  /entre la lluvia/,
  /la naturaleza siempre tiene la ultima palabra/,
  /complejidad de la existencia/,
];

const projectEvidencePatterns = [
  /levantamiento topografico integral/,
  /medicion de area de techumbre/,
  /calculo de volumen(?:es)?/,
  /fraccionamiento paraiso 2/,
  /replanteo de lotes/,
  /perfil longitudinal.*canal/,
  /seccion de canal/,
  /escaneo lidar de alta precision/,
  /ortomosaico.*modelo digital/,
  /optimizacion de plataformas/,
  /proyecto en acero/,
  /estructura metalica para locales/,
  /proyecto ejecutivo/,
  /analisis estructural/,
  /complejo habitacional/,
  /visualizacion de cuenca/,
  /visualizacion de curvas de nivel/,
  /inicio de obra/,
  /visita de obra/,
  /en obra/,
  /colando|colado/,
  /cimbrando/,
  /volando sobre el rio/,
  /volar en la parroquia/,
  /sabado aereo en puerto vallarta/,
];

export function isFacebookProject(post: FacebookPost) {
  const message = normalizedText(post.message || post.story);
  if (!message || excludedProjectPatterns.some((pattern) => pattern.test(message))) return false;
  return projectEvidencePatterns.some((pattern) => pattern.test(message));
}

export type ProjectCategory = "Residencial" | "Topografía" | "Estructural";

export function classifyFacebookProject(post: FacebookPost): ProjectCategory[] {
  const message = normalizedText(post.message || post.story);
  const categories: ProjectCategory[] = [];

  if (
    /topograf|lidar|gnss|rtk|ntrip|replanteo|ortomosaico|curvas de nivel|volumen|cuenca|canal|vuelo|volando/.test(
      message,
    )
  ) {
    categories.push("Topografía");
  }
  if (/estructur|acero|cimbra|cimbrando|colado|colando|firme|cimentacion/.test(message)) {
    categories.push("Estructural");
  }
  if (/vivienda|habitacional|fraccionamiento|lote|lotificacion|residencial/.test(message)) {
    categories.push("Residencial");
  }

  return categories.length ? categories : ["Estructural"];
}

export function getFacebookProjectLocation(post: FacebookPost) {
  const message = normalizedText(post.message || post.story);
  const locations: Array<[RegExp, string]> = [
    [/san blas/, "San Blas, Nayarit"],
    [/paraiso 2|bahia de banderas/, "Bahía de Banderas, Nayarit"],
    [/puerto vallarta/, "Puerto Vallarta, Jalisco"],
    [/rio mololoa/, "Río Mololoa, Nayarit"],
    [/parroquia de compostela|compostela/, "Compostela, Nayarit"],
    [/xalisco|arroyo .?el indio/, "Xalisco, Nayarit"],
    [/sangangu?ey|tepic/, "Tepic, Nayarit"],
    [/nayarit/, "Nayarit"],
    [/jalisco/, "Jalisco"],
  ];
  return locations.find(([pattern]) => pattern.test(message))?.[1] || "México";
}

function cleanLine(value: string) {
  return value
    .replace(/^[\s\p{P}\p{S}]+/u, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getFacebookProjectTitle(post: FacebookPost) {
  const lines = (post.message || post.story || "Proyecto IRP")
    .split(/\r?\n/)
    .map(cleanLine)
    .filter(Boolean);
  const title = lines[0] || "Proyecto IRP";
  return title.length > 92 ? `${title.slice(0, 89).trim()}...` : title;
}

export function getFacebookProjectDescription(post: FacebookPost) {
  const message = (post.message || post.story || "Proyecto desarrollado por IRP.")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return message.length > 310 ? `${message.slice(0, 307).trim()}...` : message;
}
