import { EDUCATION, EXPERIENCES } from '../data/portfolioData';

export function ExperienceSection() {
  return (
    <section id="experience" className="section-block experience-section">
      <div className="container">
        <div className="section-header" data-reveal>
          <span className="section-number">04 · Journey</span>
          <h2 className="section-title">Experience &amp; Education</h2>
        </div>

        <div className="exp-edu-grid">
          {/* Professional Timeline */}
          <div className="timeline-column">
            <h3 className="subsection-heading" data-reveal>
              Experience
            </h3>

            <div className="timeline">
              {EXPERIENCES.map((exp) => (
                <article key={exp.id} className="timeline-item" data-reveal>
                  <div className="timeline-item__marker" aria-hidden="true" />
                  <div className="timeline-item__head">
                    <div>
                      <span className="timeline-item__period">{exp.period}</span>
                      <h4 className="timeline-item__org">{exp.organization}</h4>
                      <p className="timeline-item__role">
                        {exp.role} · <span>{exp.location}</span>
                      </p>
                    </div>
                  </div>
                  <ul className="timeline-item__list">
                    {exp.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="education-column">
            <h3 className="subsection-heading" data-reveal>
              Education
            </h3>

            <div className="education-stack">
              {EDUCATION.map((edu) => (
                <article key={edu.institution} className="edu-card" data-reveal>
                  <div className="edu-card__top">
                    <span className="edu-card__period">{edu.period}</span>
                    <span className="edu-card__metric">{edu.metric}</span>
                  </div>
                  <h4 className="edu-card__inst">{edu.institution}</h4>
                  <p className="edu-card__degree">{edu.degree}</p>

                  {edu.coursework && (
                    <div className="edu-card__coursework">
                      <span className="edu-card__course-label">
                        Relevant Coursework
                      </span>
                      <div className="edu-card__course-tags">
                        {edu.coursework.map((cw) => (
                          <span key={cw} className="course-chip">
                            {cw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
