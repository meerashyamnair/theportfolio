import { useState } from 'react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';

function ProjectCard({
  project,
  isExpanded,
  onToggle,
}: {
  project: ProjectItem;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <article
      className={`project-card ${isExpanded ? 'is-expanded' : ''} ${
        project.number === '01' ? 'project-card--featured' : ''
      }`}
      data-reveal
    >
      <div className="project-card__header">
        <div className="project-card__meta">
          <span className="project-card__num">{project.number}</span>
          <span className="project-card__domain">{project.domain}</span>
        </div>

        {project.status && (
          <span className="project-card__status">
            <span className="status-dot" aria-hidden="true" />
            {project.status}
          </span>
        )}
      </div>

      <h3 className="project-card__title">{project.title}</h3>
      <p className="project-card__desc">{project.description}</p>

      {project.pipeline && (
        <div className="project-pipeline" aria-label="System pipeline architecture">
          {project.pipeline.map((step, i) => (
            <div key={step} className="project-pipeline__node">
              <span>{step}</span>
              {i < project.pipeline!.length - 1 && (
                <span className="project-pipeline__arrow" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="project-card__tech">
        {project.technologies.map((tech) => (
          <span key={tech} className="tech-chip">
            {tech}
          </span>
        ))}
      </div>

      <div className="project-card__expand-wrap">
        <button
          type="button"
          className="project-expand-btn"
          aria-expanded={isExpanded}
          onClick={onToggle}
        >
          <span>{isExpanded ? 'Hide System Details' : 'Inspect Capabilities'}</span>
          <span className="project-expand-btn__icon" aria-hidden="true">
            {isExpanded ? '−' : '+'}
          </span>
        </button>

        <div className={`project-card__drawer ${isExpanded ? 'is-open' : ''}`}>
          <div className="project-card__drawer-inner">
            <p className="project-features-label">Key Capabilities &amp; Architecture</p>
            <ul className="project-features">
              {project.features.map((feat) => (
                <li key={feat}>{feat}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  // Expand the first project by default so visitors immediately see rich depth
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'adhd-productivity': true,
  });

  const toggleProject = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="projects" className="section-block projects-section">
      <div className="container">
        <div className="section-header section-header--split" data-reveal>
          <div>
            <span className="section-number">03 · Selected Engineering</span>
            <h2 className="section-title">Featured Projects</h2>
          </div>
          <p className="section-subtitle">
            Systems built across Java, Python, SQL, and full-stack web
            technologies—focused on assistive UX, predictive pipelines, and
            structured data platforms.
          </p>
        </div>

        <div className="projects-grid">
          {PROJECTS.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isExpanded={Boolean(expandedIds[project.id])}
              onToggle={() => toggleProject(project.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
