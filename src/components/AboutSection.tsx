import { ABOUT_PARAGRAPHS, ABOUT_PILLARS, PROFILE } from '../data/portfolioData';

export function AboutSection() {
  return (
    <section id="about" className="section-block about-section">
      <div className="container">
        <div className="section-header" data-reveal>
          <span className="section-number">01 · Profile</span>
          <h2 className="section-title">A Little About Me</h2>
        </div>

        <div className="about-layout">
          <div className="about-narrative">
            <p className="about-lead" data-reveal>
              {ABOUT_PARAGRAPHS[0]}
            </p>
            <div className="about-secondary" data-reveal>
              <p>{ABOUT_PARAGRAPHS[1]}</p>
              <p>{ABOUT_PARAGRAPHS[2]}</p>
            </div>

            <div className="about-facts" data-reveal>
              <div className="fact-chip">
                <span className="fact-chip__label">Location</span>
                <span className="fact-chip__val">{PROFILE.location}</span>
              </div>
              <div className="fact-chip">
                <span className="fact-chip__label">Degree</span>
                <span className="fact-chip__val">B.Tech CSE · 2024–2028</span>
              </div>
              <div className="fact-chip">
                <span className="fact-chip__label">Standing</span>
                <span className="fact-chip__val">9.3 / 10 CGPA</span>
              </div>
            </div>
          </div>

          <div className="about-pillars">
            {ABOUT_PILLARS.map((pillar) => (
              <article key={pillar.code} className="pillar-card" data-reveal>
                <div className="pillar-card__head">
                  <span className="pillar-card__code">{pillar.code}</span>
                  <h3 className="pillar-card__title">{pillar.title}</h3>
                </div>
                <p className="pillar-card__detail">{pillar.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
