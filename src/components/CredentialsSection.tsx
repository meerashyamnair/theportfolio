import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  INTERESTS,
  VOLUNTEERING,
} from '../data/portfolioData';

interface CredentialsSectionProps {
  showProfessional?: boolean;
  showInterests?: boolean;
}

export function CredentialsSection({
  showProfessional = true,
  showInterests = true,
}: CredentialsSectionProps) {
  return (
    <section className="section-block credentials-section">
      <div className="container">
        {showProfessional && (
          <>
            {/* Certifications */}
            <div className="cred-block">
              <div className="section-header" data-reveal>
                <span className="section-number">05 · Credentials</span>
                <h2 className="section-title">Certifications</h2>
              </div>

              <div className="certs-grid">
                {CERTIFICATIONS.map((cert, idx) => (
                  <article key={cert.title} className="cert-card" data-reveal>
                    <span className="cert-card__num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="cert-card__body">
                      <h3 className="cert-card__title">{cert.title}</h3>
                      <p className="cert-card__issuer">{cert.issuer}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="section-rule" />

            {/* Achievements & Volunteering */}
            <div className="cred-block cred-split">
              <div>
                <div className="section-header" data-reveal>
                  <span className="section-number">06 · Campus &amp; Community</span>
                  <h2 className="section-title">Achievements &amp; Activities</h2>
                </div>

                <ul className="achievements-list">
                  {ACHIEVEMENTS.map((item, idx) => (
                    <li key={item} className="achievement-item" data-reveal>
                      <span className="achievement-item__idx">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="section-header" data-reveal>
                  <span className="section-number">07 · Service</span>
                  <h2 className="section-title">Volunteering</h2>
                </div>

                <article className="volunteer-card" data-reveal>
                  <div className="volunteer-card__head">
                    <h3 className="volunteer-card__role">{VOLUNTEERING.role}</h3>
                    <span className="volunteer-card__period">
                      {VOLUNTEERING.period}
                    </span>
                  </div>
                  <p className="volunteer-card__loc">{VOLUNTEERING.location}</p>
                  <div className="volunteer-card__tags">
                    {VOLUNTEERING.items.map((item) => (
                      <span key={item} className="volunteer-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              </div>
            </div>
          </>
        )}

        {showProfessional && showInterests && <div className="section-rule" />}

        {showInterests && (
          /* Interests */
          <div className="cred-block">
            <div className="section-header" data-reveal>
              <span className="section-number">08 · Focus Areas</span>
              <h2 className="section-title">Areas of Interest</h2>
            </div>

            <div className="interests-grid">
              {INTERESTS.map((interest, idx) => (
                <article key={interest.title} className="interest-tile" data-reveal>
                  <div className="interest-tile__top">
                    <span className="interest-tile__index">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="interest-tile__tag">{interest.tag}</span>
                  </div>
                  <h3 className="interest-tile__title">{interest.title}</h3>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
