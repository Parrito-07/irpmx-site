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
  public_title?: string;
  public_summary?: string;
  public_location?: string;
  project_categories?: ProjectCategory[];
  public_tags?: string[];
  is_project?: boolean;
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

export function getFacebookPostPreview(story: string | undefined, message: string | undefined, summary: string) {
  const text = [story, message].filter(Boolean).join(" ").replace(/\s+/g, " ").trim() || summary;
  const characters = Array.from(text);
  const isTruncated = characters.length > 190;
  return {
    text,
    preview: isTruncated ? `${characters.slice(0, 187).join("").trimEnd()}…` : text,
    isTruncated,
  };
}

function getPostImageIdentity(source: string) {
  try {
    const url = new URL(source);
    const hostname = url.hostname.toLowerCase();
    const isFacebookCdn =
      hostname === "fbcdn.net" ||
      hostname.endsWith(".fbcdn.net") ||
      hostname === "fbsbx.com" ||
      hostname.endsWith(".fbsbx.com");
    if (isFacebookCdn) {
      const proxiedSource = url.searchParams.get("url");
      if (proxiedSource) return `facebook-proxy:${proxiedSource}`;
      if (hostname.startsWith("scontent")) return `facebook:${url.pathname}`;
    }
  } catch {
    return source;
  }
  return source;
}

export function getPostImages(post: FacebookPost) {
  const images: string[] = [];

  function visit(items?: FacebookAttachment[]) {
    for (const item of items ?? []) {
      const imageCountBeforeChildren = images.length;
      visit(item.subattachments?.data);
      if (images.length > imageCountBeforeChildren) continue;
      const src = item.media?.image?.src;
      if (src) images.push(src);
    }
  }

  visit(post.attachments?.data);
  const combined = images.length > 1 ? images : [post.full_picture, ...images];
  const seen = new Set<string>();
  return combined.filter((source): source is string => {
    if (!source) return false;
    const identity = getPostImageIdentity(source);
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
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
  if (typeof post.is_project === "boolean") return post.is_project;
  const message = normalizedText(post.message || post.story);
  if (!message || excludedProjectPatterns.some((pattern) => pattern.test(message))) return false;
  return projectEvidencePatterns.some((pattern) => pattern.test(message));
}

export const projectCategories = ["Topografía", "Estructural", "Arquitectura", "Hidrología"] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export type FacebookEquipmentTag =
  | "Matrice 400"
  | "Zenmuse L3"
  | "DJI D-RTK 3"
  | "GNSS RTK"
  | "LiDAR"
  | "Civil 3D"
  | "BIM/Revit";

const projectCategoryPatterns: Record<ProjectCategory, RegExp> = {
  Topografía:
    /topograf|lidar|gnss|\brtk\b|ntrip|replanteo|ortomosaico|curvas de nivel|volumen|levantamiento|nube de puntos|fotogram|geodes|\bmd[est]\b|\btin\b/,
  Estructural:
    /estructur|acero|cimbra|cimbrando|colado|colando|firme|cimentacion|analisis sismico|dictamen|refuerzo|rehabilitacion|\bviga|\bcolumna|\blosa/,
  Arquitectura:
    /arquitect|proyecto ejecutivo|diseno arquitect|planos arquitect|vivienda|habitacional|residencial|remodelacion|ampliacion|diseno de interiores|render/,
  Hidrología:
    /hidrolog|hidraul|cuenca|canal|dren|escurr|inundacion|\brio\b|arroyo|pluvial|batimetr|cauce|gasto de diseno|hec[-\s]?(?:ras|hms)|\bswmm\b/,
};

const equipmentTagPatterns: Array<[FacebookEquipmentTag, RegExp]> = [
  ["Matrice 400", /(?:dji\s*)?matrice\s*400(?:\s*rtk)?/],
  ["Zenmuse L3", /(?:dji\s*)?zenmuse\s*l3/],
  ["DJI D-RTK 3", /(?:dji\s*)?d[-\s]?rtk\s*3/],
  ["GNSS RTK", /(?:gnss|gps)\s*rtk|rtk\s*(?:gnss|gps)|\brtk\b|\bntrip\b|\bppk\b/],
  ["LiDAR", /\blidar\b/],
  ["Civil 3D", /\bcivil\s*3d\b/],
  ["BIM/Revit", /\bbim\b|\brevit\b/],
];

export function classifyProjectText(value = ""): ProjectCategory[] {
  const message = normalizedText(value);
  if (!message) return [];
  return projectCategories.filter((category) => projectCategoryPatterns[category].test(message));
}

export function classifyFacebookProject(post: FacebookPost): ProjectCategory[] {
  if (post.project_categories) {
    return post.project_categories.filter((category): category is ProjectCategory =>
      projectCategories.includes(category),
    );
  }
  return classifyProjectText(post.message || post.story);
}

export function getFacebookEquipmentTags(post: FacebookPost): FacebookEquipmentTag[] {
  if (post.public_tags) {
    return post.public_tags.filter((tag): tag is FacebookEquipmentTag =>
      equipmentTagPatterns.some(([equipment]) => equipment === tag),
    );
  }
  const message = normalizedText(post.message || post.story);
  if (!message) return [];
  return equipmentTagPatterns.filter(([, pattern]) => pattern.test(message)).map(([tag]) => tag);
}

export function getFacebookProjectTags(post: FacebookPost): string[] {
  if (post.public_tags) return post.public_tags;
  return Array.from(new Set([...classifyFacebookProject(post), ...getFacebookEquipmentTags(post)]));
}

export function getFacebookProjectLocation(post: FacebookPost) {
  if (post.public_location) return post.public_location;
  const message = normalizedText(post.message || post.story);
  const locations: Array<[RegExp, string]> = [
    [/san blas/, "San Blas, Nayarit"],
    [/bahia de banderas/, "Bahía de Banderas, Nayarit"],
    [/puerto vallarta/, "Puerto Vallarta, Jalisco"],
    [/compostela/, "Compostela, Nayarit"],
    [/xalisco/, "Xalisco, Nayarit"],
    [/tepic/, "Tepic, Nayarit"],
    [/nayarit/, "Nayarit"],
    [/jalisco/, "Jalisco"],
    [/sonora/, "Sonora"],
  ];
  return locations.find(([pattern]) => pattern.test(message))?.[1] || "Ubicación no publicada";
}

type PublicActivity = {
  title: string;
  summary: string;
};

function getPublicActivity(post: FacebookPost): PublicActivity {
  const message = normalizedText(post.message || post.story);
  const categories = classifyFacebookProject(post);

  if (/calculo de volumen(?:es)?|corte|relleno|terraplen/.test(message)) {
    return {
      title: "Control de volúmenes",
      summary:
        "Comparación técnica de superficies para documentar movimientos de tierra y apoyar el control del proyecto.",
    };
  }
  if (/replanteo/.test(message)) {
    return {
      title: "Replanteo y control topográfico",
      summary:
        "Control de puntos, ejes y niveles para apoyar la ejecución y la verificación geométrica en campo.",
    };
  }
  if (/lidar|nube de puntos|ortomosaico|modelo digital|fotogram/.test(message)) {
    return {
      title: "Levantamiento LiDAR",
      summary:
        "Captura y procesamiento geoespacial para generar información del terreno útil para planeación, diseño y control.",
    };
  }
  if (/levantamiento topograf|topograf|geodes|\brtk\b|\bgnss\b/.test(message)) {
    return {
      title: "Levantamiento topográfico",
      summary:
        "Captura y control geoespacial para producir información topográfica trazable conforme al alcance del encargo.",
    };
  }
  if (categories.includes("Hidrología")) {
    return {
      title: "Estudio hidrológico",
      summary:
        "Análisis hidrológico e hidráulico para apoyar decisiones de planeación, drenaje y protección del proyecto.",
    };
  }
  if (categories.includes("Estructural")) {
    return {
      title: "Ingeniería estructural",
      summary:
        "Análisis y desarrollo técnico de elementos estructurales conforme al alcance y la etapa del encargo.",
    };
  }
  if (categories.includes("Arquitectura")) {
    return {
      title: "Coordinación arquitectónica",
      summary:
        "Desarrollo y coordinación de información arquitectónica para apoyar la documentación y ejecución del proyecto.",
    };
  }
  if (/inicio de obra|visita de obra|en obra|colando|colado|cimbrando/.test(message)) {
    return {
      title: "Seguimiento de obra",
      summary: "Registro y seguimiento técnico de actividades de obra conforme a la etapa observada.",
    };
  }
  if (/certificacion|curso|capacitacion/.test(message)) {
    return {
      title: "Actualización profesional",
      summary: "Actividad de formación y actualización técnica del equipo de IRP.",
    };
  }
  if (/geoide|tecnologia|ingenieria|arquitectura|hidrologia|topografia/.test(message)) {
    return {
      title: "Divulgación técnica",
      summary: "Contenido técnico compartido por IRP para explicar herramientas, procesos y criterios de trabajo.",
    };
  }
  return {
    title: "Actividad de IRP",
    summary: "Actualización de actividad técnica publicada por IRP.",
  };
}

function publicLocationLabel(location: string) {
  if (location === "Ubicación no publicada") return "";
  return location.split(",")[0]?.trim() || "";
}

export function getFacebookProjectTitle(post: FacebookPost) {
  if (post.public_title) return post.public_title;
  const message = normalizedText(post.message || post.story);
  const activity = getPublicActivity(post);
  if (/paraiso 2/.test(message)) return `Paraíso 2 · ${activity.title}`;
  const location = publicLocationLabel(getFacebookProjectLocation(post));
  return location ? `${activity.title} · ${location}` : activity.title;
}

export function getFacebookProjectDescription(post: FacebookPost) {
  if (post.public_summary) return post.public_summary;
  return getPublicActivity(post).summary;
}
