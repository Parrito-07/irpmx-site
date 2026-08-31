"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ExternalLink, MapPin, RefreshCw } from "lucide-react";
import { FacebookMedia } from "./FacebookMedia";
import {
  getFacebookPostUrl,
  getFacebookProjectDescription,
  getFacebookProjectLocation,
  getFacebookProjectTags,
  getFacebookProjectTitle,
  type FacebookPost,
  type FacebookResponse,
} from "../lib/facebook";

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function getPublicationPreview(story: string | undefined, message: string | undefined, summary: string) {
  const compactText = [story, message].filter(Boolean).join(" ").replace(/\s+/g, " ").trim() || summary;
  const characters = Array.from(compactText);
  if (characters.length <= 190) return compactText;
  return `${characters.slice(0, 187).join("").trimEnd()}…`;
}

export function PublicationGrid() {
  const [posts, setPosts] = useState<FacebookPost[]>([]);
  const [after, setAfter] = useState<string | undefined>();
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadedPostIdsRef = useRef(new Set<string>());
  const seenCursorsRef = useRef(new Set<string>());

  const loadPosts = useCallback(async (cursor?: string, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);

    const params = new URLSearchParams({ limit: "12" });
    if (cursor) params.set("after", cursor);

    try {
      const response = await fetch(`/api/facebook/posts?${params.toString()}`, { cache: "no-store" });
      const payload = (await response.json()) as FacebookResponse;
      if (!response.ok || payload.error) throw new Error(payload.error || "No se pudieron cargar las publicaciones.");

      const incoming = Array.from(new Map((payload.posts ?? []).map((post) => [post.id, post])).values());
      if (!append) {
        loadedPostIdsRef.current.clear();
        seenCursorsRef.current.clear();
      }
      const newPosts = incoming.filter((post) => !loadedPostIdsRef.current.has(post.id));
      for (const post of newPosts) loadedPostIdsRef.current.add(post.id);

      if (append) {
        if (newPosts.length) setPosts((current) => [...current, ...newPosts]);
      } else {
        setPosts(newPosts);
      }

      const nextAfter = payload.paging?.after;
      const canLoadNext = Boolean(
        payload.paging?.hasNext &&
          nextAfter &&
          nextAfter !== cursor &&
          !seenCursorsRef.current.has(nextAfter),
      );
      if (canLoadNext && nextAfter) seenCursorsRef.current.add(nextAfter);
      setAfter(canLoadNext ? nextAfter : undefined);
      setHasNext(canLoadNext);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar las publicaciones.");
      setHasNext(false);
    } finally {
      if (append) setLoadingMore(false);
      else setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadPosts(), 0);
    return () => window.clearTimeout(timer);
  }, [loadPosts]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNext) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && after && !loadingMore && !loading) void loadPosts(after, true);
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [after, hasNext, loadPosts, loading, loadingMore]);

  return (
    <section className="publications-panel" aria-busy={loading || loadingMore}>
      <div className="publication-toolbar">
        <span role="status">{posts.length ? `${posts.length} publicaciones` : "Publicaciones recientes"}</span>
        <button type="button" className="secondary-action" onClick={() => void loadPosts()} disabled={loading}>
          <RefreshCw size={16} className={loading ? "spin" : ""} /> Actualizar
        </button>
      </div>

      {loading ? (
        <div className="post-grid" role="status" aria-label="Cargando publicaciones">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="post-card skeleton" key={index} />
          ))}
        </div>
      ) : null}
      {error && !posts.length ? (
        <p className="status-message">No pudimos mostrar las publicaciones en este momento. Intenta de nuevo.</p>
      ) : null}
      {posts.length ? (
        <div className="post-grid">
          {posts.map((post, index) => (
            <PostCard key={post.id} post={post} eager={index < 3} />
          ))}
        </div>
      ) : null}
      {error && posts.length ? (
        <div className="status-message load-more-error" role="status">
          <p>No pudimos cargar más publicaciones. Puedes seguir explorando las disponibles.</p>
          {after ? (
            <button type="button" className="secondary-action" onClick={() => void loadPosts(after, true)}>
              Reintentar
            </button>
          ) : null}
        </div>
      ) : null}
      <div ref={sentinelRef} className="scroll-sentinel" aria-hidden="true" />
      {loadingMore ? <p className="status-message" role="status">Cargando más publicaciones...</p> : null}
    </section>
  );
}

function PostCard({ post, eager }: { post: FacebookPost; eager?: boolean }) {
  const label = getFacebookProjectTitle(post);
  const summary = getFacebookProjectDescription(post);
  const location = getFacebookProjectLocation(post);
  const tags = getFacebookProjectTags(post);
  const story = post.story?.trim() ? post.story : undefined;
  const message = post.message?.trim() ? post.message : undefined;
  const hasOriginalText = Boolean(story || message);
  const [expanded, setExpanded] = useState(false);
  const expandableId = useId();
  const preview = getPublicationPreview(story, message, summary);

  return (
    <article className="post-card">
      <FacebookMedia post={post} label={label} eager={eager} />
      <div className="post-body">
        <time dateTime={post.created_time}>
          {post.created_time ? dateFormatter.format(new Date(post.created_time)) : "Facebook"}
        </time>
        <h2>{label}</h2>
        {location !== "Ubicación no publicada" ? (
          <span className="post-location">
            <MapPin size={14} /> {location}
          </span>
        ) : null}
        {!expanded ? <p className="post-preview">{preview}</p> : null}
        <div id={expandableId} className="post-expandable-content" hidden={!expanded}>
          {hasOriginalText ? (
            <div className="post-copy">
              {story ? <div>{story}</div> : null}
              {message ? <div>{message}</div> : null}
            </div>
          ) : (
            <p>{summary}</p>
          )}
          <div className="tag-list post-tags">
            {tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <a className="post-link" href={getFacebookPostUrl(post)} target="_blank" rel="noopener noreferrer">
            Ver en Facebook <ExternalLink size={15} />
          </a>
        </div>
        <button
          type="button"
          className="post-expand-toggle"
          aria-expanded={expanded}
          aria-controls={expandableId}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? "Ver menos" : "Ver más"}
          <ChevronDown size={17} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
