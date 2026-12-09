import { useState } from 'react';
import { SKILL_CATEGORIES, SOFT_SKILLS } from '../data/portfolioData';

export function SkillsSection() {
  const [activeCat, setActiveCat] = useState<string>('all');

  const visibleCategories =
    activeCat === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((c) => c.id === activeCat);

  return (
    <section id="skills" className="section-block skills-section">
      <div className="container">
        <div className="section-header section-header--split" data-reveal>
          <div>
            <span className="section-number">02 · Capabilities</span>
            <h2 className="section-title">Technical Skills</h2>
          </div>

          <div className="skills-filter" role="tablist" aria-label="Filter skills by category">
            <button
              type="button"
              role="tab"
              aria-selected={activeCat === 'all'}
              className={`filter-pill ${activeCat === 'all' ? 'is-active' : ''}`}
              onClick={() => setActiveCat('all')}
            >
              All
            </button>
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCat === cat.id}
                className={`filter-pill ${activeCat === cat.id ? 'is-active' : ''}`}
                onClick={() => setActiveCat(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="skills-grid">
          {visibleCategories.map((category, idx) => (
            <article key={category.id} className="skill-card" data-reveal>
              <div className="skill-card__top">
                <span className="skill-card__index">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="skill-card__title">{category.label}</h3>
              </div>

              <ul className="skill-tags">
                {category.items.map((skill) => (
                  <li key={skill} className="skill-tag">
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="soft-skills-bar" data-reveal>
          <span className="soft-skills-bar__label">Interpersonal &amp; Approach</span>
          <div className="soft-skills-bar__items">
            {SOFT_SKILLS.map((item) => (
              <span key={item} className="soft-skill-item">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
