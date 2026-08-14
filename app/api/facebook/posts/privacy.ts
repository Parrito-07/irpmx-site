import {
  classifyFacebookProject,
  getFacebookPostUrl,
  getFacebookProjectDescription,
  getFacebookProjectLocation,
  getFacebookProjectTags,
  getFacebookProjectTitle,
  isFacebookProject,
  type FacebookPost,
} from "../../../lib/facebook.ts";

function normalizedText(value = "") {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const restrictedRepublishPatterns = [
  /\bomni\b/,
  /\bnauka\b/,
  /\bvidanta\b/,
  /\bhyatt\b|\bhiyatt\b/,
  /\bsan arturo\b/,
  /\bpunta (?:de )?mita\b/,
  /\bgrupo madrigal\b|\bjeniffer madrigal\b|\bedgar moreno garcia\b/,
  /\bconnie\b|\bcurtis\b|\bsan vicente(?: del mar)?\b/,
  /\blarqdesign\b|\bel tigre\b|\bconavi\b|\bzona yaqui\b/,
  /\brio mololoa\b|\bparroquia de compostela\b|\barroyo .?el indio\b|\bvolcan sangangu?ey\b/,
  /\bparcela\s*22[23]\b|\blago real\b|\bamenity park\b|\bcampo de golf\b|\bpontoque\b/,
  /\bingreso omni\b|\bcisa\b|\birp[-\s]?lidar\b|\bct\.?\s*p\b/,
  /\b(?:calle|colonia|domicilio|direccion)\b/,
  /\b(?:c\.?\s*p\.?|codigo postal)\s*:?[\s-]*\d{5}\b/,
  /\b(?:coordenadas?|latitud|longitud|utm)\b/,
  /\b(?:manzana|lote)\s*(?:no\.?|num(?:ero)?\.?|#)?\s*\d+/,
];

const reviewedMediaPostIds = new Set<string>();

export function isFacebookPostSafeToRepublish(post: FacebookPost) {
  const message = normalizedText(post.message || post.story);
  if (!message) return false;
  return !restrictedRepublishPatterns.some((pattern) => pattern.test(message));
}

function getPublicLocation(post: FacebookPost) {
  const message = normalizedText(post.message || post.story);
  if (/singayta/.test(message)) return "San Blas, Nayarit";
  if (/paraiso 2/.test(message)) return "Bahía de Banderas, Nayarit";
  return getFacebookProjectLocation(post);
}

export function sanitizeFacebookPost(post: FacebookPost): FacebookPost | null {
  if (!isFacebookPostSafeToRepublish(post)) return null;

  const localizedPost = {
    ...post,
    public_location: getPublicLocation(post),
  } satisfies FacebookPost;
  const publicPost = {
    ...localizedPost,
    public_title: getFacebookProjectTitle(localizedPost),
    public_summary: getFacebookProjectDescription(localizedPost),
    project_categories: classifyFacebookProject(localizedPost),
    public_tags: getFacebookProjectTags(localizedPost),
    is_project: isFacebookProject(localizedPost),
  } satisfies FacebookPost;
  const mediaReviewed = reviewedMediaPostIds.has(publicPost.id);

  return {
    id: publicPost.id,
    created_time: publicPost.created_time,
    facebook_url: getFacebookPostUrl(publicPost),
    full_picture: mediaReviewed ? publicPost.full_picture : undefined,
    attachments: mediaReviewed ? publicPost.attachments : undefined,
    public_title: publicPost.public_title,
    public_summary: publicPost.public_summary,
    public_location: publicPost.public_location,
    project_categories: publicPost.project_categories,
    public_tags: publicPost.public_tags,
    is_project: publicPost.is_project,
  };
}
