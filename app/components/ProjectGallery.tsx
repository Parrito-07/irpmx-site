"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { ChevronDown, ExternalLink, MapPin, RefreshCw } from "lucide-react";
import { projects } from "../data";
import {
  classifyFacebookProject,
  classifyProjectText,
  getFacebookPostUrl,
  getFacebookPostPreview,
  getFacebookProjectDescription,
  getFacebookProjectLocation,
  getFacebookProjectTags,
  getFacebookProjectTitle,
  getPostImages,
  getVideoSource,
  isFacebookProject,
  projectCategories,
  type FacebookPost,
  type FacebookResponse,
  type ProjectCategory,
} from "../lib/facebook";
import { FacebookMedia } from "./FacebookMedia";

const filters = ["Todos", ...projectCategories] as const;
const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  month: "long",
  year: "numeric",
});

type ProjectItem = {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  categories: ProjectCategory[];
  tags: string[];
  image?: string;
  imageLabel?: string;
  displayDate?: string;
  facebookPost?: FacebookPost;
  facebookStory?: string;
  facebookMessage?: string;
};

const fixedProjects: ProjectItem[] = projects
  .filter(
    (project) =>
      Boolean(project.title.trim() && project.description.trim() && project.image) &&
      !/visual institucional/i.test(project.imageLabel || ""),
  )
  .map((project, index) => {
    const declaredCategories = project.categories.filter((category): category is ProjectCategory =>
      projectCategories.includes(category as ProjectCategory),
    );
    const categories = declaredCategories.length
      ? declaredCategories
      : classifyProjectText([project.title, project.description, ...project.tags].join(" "));
    return {
      id: `fixed-${project.year}-${index}`,
      title: project.title,
      description: project.description,
      date: `${project.year}-01-01T12:00:00-06:00`,
      displayDate: project.year,
      location: project.location,
      categories,
      tags: Array.from(new Set([...categories, ...project.tags])),
      image: project.image,
      imageLabel: project.imageLabel,
    };
  });

function toProject(post: FacebookPost): ProjectItem {
  const categories = classifyFacebookProject(post);
  const facebookStory = post.story?.trim() ? post.story : undefined;
  const facebookMessage = post.message?.trim() ? post.message : undefined;
  return {
    id: `facebook-${post.id}`,
    title: getFacebookProjectTitle(post),
    description: getFacebookProjectDescription(post),
    date: post.created_time || "1970-01-01T00:00:00Z",
    location: getFacebookProjectLocation(post),
    categories,
    tags: getFacebookProjectTags(post),
    facebookPost: post,
    facebookStory,
    facebookMessage,
  };
}

function isPresentableFacebookProject(post: FacebookPost) {
  const hasOriginalText = Boolean(post.message?.trim() || post.story?.trim());
  const hasMedia = Boolean(getVideoSource(post) || getPostImages(post).length);
  return hasOriginalText && hasMedia && isFacebookProject(post);
}

function FacebookProjectDetails({
  post,
  story,
  message,
  summary,
  tags,
}: {
  post: FacebookPost;
  story?: string;
  message?: string;
  summary: string;
  tags: string[];
}) {
  const [expanded, setExpanded] = useState(false);
  const expandableId = useId();
  const hasOriginalText = Boolean(story || message);
  const { preview, isTruncated } = getFacebookPostPreview(story, message, summary);
  const fullContent = (
    <>
      {hasOriginalText ? (
        <div className="project-source-copy">
          {story ? <p>{story}</p> : null}
          {message ? <p>{message}</p> : null}
        </div>
      ) : (
        <p>{summary}</p>
      )}
      <div className="tag-list project-tags">
        {tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <a className="post-link" href={getFacebookPostUrl(post)} target="_blank" rel="noopener noreferrer">
        Ver proyecto en Facebook <ExternalLink size={15} />
      </a>
    </>
  );

  if (!isTruncated) return fullContent;

  return (
    <>
      {!expanded ? <p className="project-preview">{preview}</p> : null}
      <div id={expandableId} className="post-expandable-content project-expandable-content" hidden={!expanded}>
        {fullContent}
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
    </>
  );
}

export function ProjectGallery() {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("Todos");
  const [facebookProjects, setFacebookProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    const collected = new Map<string, FacebookPost>();
    const seenCursors = new Set<string>();
    let after: string | undefined;

    try {
      for (let page = 0; page < 10; page += 1) {
        const params = new URLSearchParams({ limit: "24" });
        if (after) params.set("after", after);
        const response = await fetch(`/api/facebook/posts?${params.toString()}`, {
          cache: "no-store",
          signal,
        });
        const payload = (await response.json()) as FacebookResponse;
        if (!response.ok || payload.error) throw new Error(payload.error || "No se pudieron cargar los proyectos.");
        for (const post of payload.posts ?? []) {
          if (collected.has(post.id)) continue;
          collected.set(post.id, post);
        }

        const nextAfter = payload.paging?.after;
        if (
          !payload.paging?.hasNext ||
          !nextAfter ||
          nextAfter === after ||
          seenCursors.has(nextAfter)
        ) {
          break;
        }
        seenCursors.add(nextAfter);
        after = nextAfter;
      }

      setFacebookProjects(Array.from(collected.values()).filter(isPresentableFacebookProject).map(toProject));
    } catch (loadError) {
      if ((loadError as Error).name !== "AbortError") {
        setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los proyectos.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void loadProjects(controller.signal), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadProjects]);

  const allProjects = useMemo(
    () => [...fixedProjects, ...[...facebookProjects].sort((a, b) => Date.parse(b.date) - Date.parse(a.date))],
    [facebookProjects],
  );
  const visibleProjects = useMemo(
    () =>
      activeFilter === "Todos"
        ? allProjects
        : allProjects.filter((project) => project.categories.includes(activeFilter)),
    [activeFilter, allProjects],
  );

  return (
    <div className="project-gallery" aria-live="polite">
      <div className="project-toolbar">
        <div className="project-filter" aria-label="Filtrar proyectos">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="project-count">
          <span>{loading ? "Cargando proyectos..." : `${visibleProjects.length} proyectos`}</span>
          <button type="button" onClick={() => void loadProjects()} disabled={loading} title="Actualizar proyectos">
            <RefreshCw size={18} className={loading ? "spin" : ""} />
            <span className="sr-only">Actualizar proyectos</span>
          </button>
        </div>
      </div>

      {error ? (
        <p className="status-message">No pudimos cargar proyectos recientes. Puedes seguir explorando los casos disponibles.</p>
      ) : null}

      {visibleProjects.length ? (
        <div className="project-grid">
          {visibleProjects.map((project, index) => (
            <article className="project-card" key={project.id}>
              {project.facebookPost ? (
                <FacebookMedia post={project.facebookPost} label={project.title} eager={index < 3} />
              ) : (
                <div className="project-media">
                  <img src={project.image} alt={project.title} loading={index < 3 ? "eager" : "lazy"} />
                  {project.imageLabel ? <span className="project-media-label">{project.imageLabel}</span> : null}
                </div>
              )}
              <div className="project-card-body">
                <div className="project-meta">
                  <time dateTime={project.date}>{project.displayDate || dateFormatter.format(new Date(project.date))}</time>
                  <span>
                    <MapPin size={14} /> {project.location}
                  </span>
                </div>
                <h2>{project.title}</h2>
                {project.facebookPost ? (
                  <FacebookProjectDetails
                    post={project.facebookPost}
                    story={project.facebookStory}
                    message={project.facebookMessage}
                    summary={project.description}
                    tags={project.tags}
                  />
                ) : (
                  <>
                    <p>{project.description}</p>
                    <div className="tag-list">
                      {project.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="status-message">Aún no hay proyectos publicados en esta categoría.</p>
      )}
    </div>
  );
}
