"use client";

import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { projects } from "../data";

const filters = ["Todos", "Residencial", "Topografía", "Estructural"] as const;

export function ProjectGallery() {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("Todos");
  const visibleProjects = useMemo(
    () =>
      activeFilter === "Todos"
        ? projects
        : projects.filter((project) => project.categories.includes(activeFilter)),
    [activeFilter],
  );

  return (
    <>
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

      {visibleProjects.length ? (
        <div className="project-grid">
          {visibleProjects.map((project) => (
            <article className="project-card" key={project.title}>
              <img src={project.image} alt={project.title} />
              <div className="project-card-body">
                <div className="project-meta">
                  <span>{project.year}</span>
                  <span>
                    <MapPin size={14} /> {project.location}
                  </span>
                </div>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <div className="tag-list">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="status-message">Aún no hay proyectos publicados en esta categoría.</p>
      )}
    </>
  );
}
