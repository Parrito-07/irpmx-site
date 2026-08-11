"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";

type FacebookImage = {
  src?: string;
};

type FacebookAttachment = {
  type?: string;
  media?: {
    image?: FacebookImage;
    source?: string;
  };
  subattachments?: {
    data?: FacebookAttachment[];
  };
};

type FacebookPost = {
  id: string;
  message?: string;
  created_time?: string;
  full_picture?: string;
  permalink_url?: string;
  facebook_url?: string;
  attachments?: {
    data?: FacebookAttachment[];
  };
};

type FacebookResponse = {
  posts?: FacebookPost[];
  paging?: { after?: string; hasNext?: boolean };
  error?: string;
};

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function collectAttachmentImages(attachments?: FacebookPost["attachments"]) {
  const images: string[] = [];

  function visit(items?: FacebookAttachment[]) {
    for (const item of items ?? []) {
      const src = item.media?.image?.src;
      if (src) images.push(src);
      visit(item.subattachments?.data);
    }
  }

  visit(attachments?.data);
  return Array.from(new Set(images));
}

function getPostImages(post: FacebookPost) {
  const attachmentImages = collectAttachmentImages(post.attachments);
  const combined = attachmentImages.length > 1 ? attachmentImages : [post.full_picture, ...attachmentImages];
  return Array.from(new Set(combined.filter(Boolean) as string[]));
}

function getVideoSource(post: FacebookPost) {
  const queue = [...(post.attachments?.data ?? [])];
  while (queue.length) {
    const item = queue.shift();
    if (!item) continue;
    if (item.media?.source && item.type?.toLowerCase().includes("video")) {
      return item.media.source;
    }
    queue.push(...(item.subattachments?.data ?? []));
  }
  return undefined;
}

export function PublicationGrid() {
  const [posts, setPosts] = useState<FacebookPost[]>([]);
  const [after, setAfter] = useState<string | undefined>();
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const mergePosts = useCallback((current: FacebookPost[], incoming: FacebookPost[]) => {
    const seen = new Set(current.map((post) => post.id));
    return [...current, ...incoming.filter((post) => !seen.has(post.id))];
  }, []);

  const loadPosts = useCallback(
    async (cursor?: string, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const params = new URLSearchParams({ limit: "12" });
      if (cursor) params.set("after", cursor);

      try {
        const response = await fetch(`/api/facebook/posts?${params.toString()}`, { cache: "no-store" });
        const payload = (await response.json()) as FacebookResponse;
        if (!response.ok || payload.error) {
          throw new Error(payload.error || "No se pudieron cargar las publicaciones.");
        }

        setPosts((current) => (append ? mergePosts(current, payload.posts ?? []) : payload.posts ?? []));
        setAfter(payload.paging?.after);
        setHasNext(Boolean(payload.paging?.hasNext && payload.paging?.after));
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar las publicaciones.");
      } finally {
        if (append) {
          setLoadingMore(false);
        } else {
          setLoading(false);
        }
      }
    },
    [mergePosts],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPosts();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadPosts]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNext) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && after && !loadingMore && !loading) {
          loadPosts(after, true);
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [after, hasNext, loadPosts, loading, loadingMore]);

  return (
    <section className="publications-panel">
      <div className="publication-toolbar">
        <span>{posts.length ? `${posts.length} publicaciones cargadas` : "facebook.com/IRPmex"}</span>
        <button className="secondary-action" onClick={() => loadPosts()} disabled={loading}>
          <RefreshCw size={16} /> Actualizar
        </button>
      </div>

      {loading ? <div className="post-grid">{Array.from({ length: 6 }).map((_, index) => <div className="post-card skeleton" key={index} />)}</div> : null}
      {error && !posts.length ? <p className="status-message">{error}</p> : null}
      {posts.length ? (
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : null}
      {error && posts.length ? <p className="status-message">{error}</p> : null}
      <div ref={sentinelRef} className="scroll-sentinel" aria-hidden="true" />
      {loadingMore ? <p className="status-message">Cargando más publicaciones...</p> : null}
    </section>
  );
}

function PostCard({ post }: { post: FacebookPost }) {
  const images = useMemo(() => getPostImages(post), [post]);
  const video = useMemo(() => getVideoSource(post), [post]);
  const [activeImage, setActiveImage] = useState(0);
  const [mediaHovered, setMediaHovered] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const postUrl = post.facebook_url || post.permalink_url || "https://www.facebook.com/IRPmex";

  useEffect(() => {
    if (video || images.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % images.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [images.length, video]);

  function showPreviousImage() {
    if (images.length < 2) return;
    setActiveImage((current) => (current - 1 + images.length) % images.length);
  }

  function showNextImage() {
    if (images.length < 2) return;
    setActiveImage((current) => (current + 1) % images.length);
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (video || images.length < 2) return;
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (video || images.length < 2 || !touchStartRef.current) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
    if (deltaX < 0) {
      showNextImage();
    } else {
      showPreviousImage();
    }
  }

  return (
    <article className="post-card">
      <div
        className="post-media"
        onMouseEnter={() => setMediaHovered(true)}
        onMouseLeave={() => setMediaHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
        }}
      >
        {video ? (
          <video
            src={video}
            poster={images[0]}
            muted
            autoPlay
            loop
            playsInline
            preload="metadata"
            style={{ transform: mediaHovered ? "scale(1.05)" : "scale(1)" }}
          />
        ) : images.length ? (
          images.map((image, index) => (
            <img
              src={image}
              alt=""
              key={image}
              className={index === activeImage ? "active" : ""}
              style={{ transform: mediaHovered ? "scale(1.05)" : "scale(1)" }}
            />
          ))
        ) : (
          <div className="post-media-empty">IRP</div>
        )}
        {!video && images.length > 1 ? (
          <div className="carousel-dots" aria-label="Imágenes de la publicación">
            {images.map((image, index) => (
              <button
                key={image}
                className={index === activeImage ? "active" : ""}
                onClick={() => setActiveImage(index)}
                aria-label={`Imagen ${index + 1}`}
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="post-body">
        <time>{post.created_time ? dateFormatter.format(new Date(post.created_time)) : "Facebook"}</time>
        <p>{post.message || "Publicación de IRP en Facebook."}</p>
        <a className="post-link" href={postUrl} target="_blank" rel="noopener noreferrer">
          Ver en Facebook <ExternalLink size={15} />
        </a>
      </div>
    </article>
  );
}
