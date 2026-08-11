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
  created_time?: string;
  full_picture?: string;
  permalink_url?: string;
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
  };
};

const GRAPH_VERSION = "v26.0";
const DEFAULT_PAGE_ID = "IRPmex";
const DEFAULT_NUMERIC_PAGE_ID = "110943617435293";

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
  const original = post.permalink_url;
  if (original?.includes("/reel/") || original?.includes("/videos/")) return original;
  const storyId = post.id.split("_")[1] || post.id;
  return `https://www.facebook.com/story.php?story_fbid=${encodeURIComponent(storyId)}&id=${encodeURIComponent(
    numericPageId,
  )}`;
}

export async function GET(request: Request) {
  const token = await readRuntimeValue("FACEBOOK_PAGE_ACCESS_TOKEN");
  const pageId = (await readRuntimeValue("FACEBOOK_PAGE_ID")) || DEFAULT_PAGE_ID;
  const numericPageId = (await readRuntimeValue("FACEBOOK_NUMERIC_PAGE_ID")) || DEFAULT_NUMERIC_PAGE_ID;

  if (!token) {
    return Response.json(
      { error: "Falta configurar FACEBOOK_PAGE_ACCESS_TOKEN en el hosting del sitio." },
      { status: 500 },
    );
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
    return Response.json(
      { error: payload.error?.message || "Facebook no devolvió publicaciones." },
      { status: graphResponse.status || 500 },
    );
  }

  return Response.json(
    {
      posts: (payload.data ?? []).map((post) => ({
        ...post,
        facebook_url: normalizeFacebookUrl(post, numericPageId),
      })),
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
