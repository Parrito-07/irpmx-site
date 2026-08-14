import { sanitizeFacebookPost } from "./privacy";

export const dynamic = "force-dynamic";

type GraphAttachment = {
  type?: string;
  media?: {
    image?: { src?: string };
    source?: string;
  };
  subattachments?: {
    data?: GraphAttachment[];
  };
};

type GraphPost = {
  id: string;
  message?: string;
  story?: string;
  created_time?: string;
  full_picture?: string;
  permalink_url?: string;
  facebook_url?: string;
  attachments?: {
    data?: GraphAttachment[];
  };
};

type GraphResponse = {
  data?: GraphPost[];
  paging?: {
    cursors?: {
      after?: string;
    };
    next?: string;
  };
  error?: {
    message?: string;
    code?: number;
    error_subcode?: number;
    type?: string;
  };
};

const GRAPH_VERSION = "v26.0";
const DEFAULT_PAGE_ID = "IRPmex";
const DEFAULT_NUMERIC_PAGE_ID = "110943617435293";
const DEFAULT_FACEBOOK_API_FALLBACK_URL = "https://bt5v9kgq2e.c38.airoapp.ai/api/facebook/posts";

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

function normalizeFacebookUrl(post: GraphPost, numericPageId: string) {
  const original = post.facebook_url || post.permalink_url;
  if (original?.includes("/reel/") || original?.includes("/videos/")) return original;
  const storyId = post.id.split("_")[1] || post.id;
  return `https://www.facebook.com/story.php?story_fbid=${encodeURIComponent(storyId)}&id=${encodeURIComponent(
    numericPageId,
  )}`;
}

async function proxyFallbackPosts(request: Request, fallbackUrl: string, numericPageId: string) {
  const requestUrl = new URL(request.url);
  const proxyUrl = new URL(fallbackUrl);
  const requestedLimit = Number(requestUrl.searchParams.get("limit") || "12");
  const limit = Math.min(Math.max(Number.isFinite(requestedLimit) ? requestedLimit : 12, 1), 24);
  const after = requestUrl.searchParams.get("after");

  proxyUrl.searchParams.set("limit", String(limit));
  if (after) proxyUrl.searchParams.set("after", after);

  const response = await fetch(proxyUrl, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  let payload: { posts?: GraphPost[]; paging?: GraphResponse["paging"]; error?: string };
  try {
    payload = (await response.json()) as typeof payload;
  } catch {
    return Response.json({ error: "La respuesta temporal de Facebook no es válida." }, { status: 502 });
  }

  if (!response.ok || payload.error) {
    return Response.json(
      { error: payload.error || "No fue posible consultar Facebook en este momento." },
      { status: response.status || 502 },
    );
  }

  return Response.json(
    {
      posts: (payload.posts ?? [])
        .filter((post) => Boolean(post.message?.trim() || post.story?.trim()))
        .flatMap((post) => {
          const publicPost = sanitizeFacebookPost({
            ...post,
            facebook_url: normalizeFacebookUrl(post, numericPageId),
          });
          return publicPost ? [publicPost] : [];
        }),
      paging: payload.paging,
    },
    { headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" } },
  );
}

async function proxyConfiguredFallbackPosts(request: Request, numericPageId: string) {
  const fallbackUrl =
    (await readRuntimeValue("FACEBOOK_API_FALLBACK_URL")) || DEFAULT_FACEBOOK_API_FALLBACK_URL;
  return proxyFallbackPosts(request, fallbackUrl, numericPageId);
}

function isExpiredAccessTokenError(error?: GraphResponse["error"]) {
  if (error?.code !== 190) return false;
  const expiredSubcodes = new Set([458, 459, 460, 463, 464, 467]);
  return (
    (typeof error.error_subcode === "number" && expiredSubcodes.has(error.error_subcode)) ||
    /expired|session has expired|access token.*(?:invalid|expired)/i.test(error.message || "")
  );
}

export async function GET(request: Request) {
  const token = await readRuntimeValue("FACEBOOK_PAGE_ACCESS_TOKEN");
  const pageId = (await readRuntimeValue("FACEBOOK_PAGE_ID")) || DEFAULT_PAGE_ID;
  const numericPageId = (await readRuntimeValue("FACEBOOK_NUMERIC_PAGE_ID")) || DEFAULT_NUMERIC_PAGE_ID;

  if (!token) {
    return proxyConfiguredFallbackPosts(request, numericPageId);
  }

  const requestUrl = new URL(request.url);
  const requestedLimit = Number(requestUrl.searchParams.get("limit") || "12");
  const limit = Math.min(Math.max(Number.isFinite(requestedLimit) ? requestedLimit : 12, 1), 24);
  const after = requestUrl.searchParams.get("after");

  const graphUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${pageId}/posts`);
  graphUrl.searchParams.set("access_token", token);
  graphUrl.searchParams.set("limit", String(limit));
  graphUrl.searchParams.set(
    "fields",
    [
      "id",
      "message",
      "story",
      "created_time",
      "permalink_url",
      "full_picture",
      "attachments{type,media,subattachments{type,media}}",
    ].join(","),
  );
  if (after) graphUrl.searchParams.set("after", after);

  const graphResponse = await fetch(graphUrl, {
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });
  const payload = (await graphResponse.json()) as GraphResponse;

  if (!graphResponse.ok || payload.error) {
    if (isExpiredAccessTokenError(payload.error)) {
      return proxyConfiguredFallbackPosts(request, numericPageId);
    }
    return Response.json(
      { error: payload.error?.message || "Facebook no devolvió publicaciones." },
      { status: graphResponse.status || 500 },
    );
  }

  return Response.json(
    {
      posts: (payload.data ?? [])
        .filter((post) => Boolean(post.message?.trim() || post.story?.trim()))
        .flatMap((post) => {
          const publicPost = sanitizeFacebookPost({
            ...post,
            facebook_url: normalizeFacebookUrl(post, numericPageId),
          });
          return publicPost ? [publicPost] : [];
        }),
      paging: {
        after: payload.paging?.cursors?.after,
        hasNext: Boolean(payload.paging?.next && payload.paging?.cursors?.after),
      },
    },
    {
      headers: {
        "Cache-Control": "s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
