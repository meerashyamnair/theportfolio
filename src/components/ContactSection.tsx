import { useState } from 'react';
import { PROFILE } from '../data/portfolioData';

interface ContactSectionProps {
  onBackToTop: () => void;
}

export function ContactSection({ onBackToTop }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback not needed since mailto link is always present
    }
  };

  return (
    <footer id="contact" className="contact-section">
      <div className="container">
        <div className="contact-hero" data-reveal>
          <span className="section-number">09 · Connect</span>
          <h2 className="contact-heading">
            Have an interesting idea?
            <br />
            <em>Let&apos;s build something.</em>
          </h2>
        </div>

        <div className="contact-grid" data-reveal>
          <div className="contact-card contact-card--email">
            <span className="contact-card__label">Email</span>
            <a href={`mailto:${PROFILE.email}`} className="contact-card__value">
              {PROFILE.email}
            </a>
            <button
              type="button"
              className="copy-email-btn"
              onClick={handleCopyEmail}
            >
              {copied ? 'Copied to clipboard' : 'Copy address'}
            </button>
          </div>

          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card contact-card--link"
          >
            <span className="contact-card__label">LinkedIn</span>
            <span className="contact-card__value">linkedin.com/in/meerashyamnair</span>
            <span className="contact-card__ext" aria-hidden="true">↗</span>
          </a>

          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card contact-card--link"
          >
            <span className="contact-card__label">GitHub</span>
            <span className="contact-card__value">github.com/meerashyamnair</span>
            <span className="contact-card__ext" aria-hidden="true">↗</span>
          </a>

          <div className="contact-card">
            <span className="contact-card__label">Location</span>
            <span className="contact-card__value">{PROFILE.location}</span>
            <span className="contact-card__sub">
              {PROFILE.college}
            </span>
          </div>
        </div>

        <div className="footer-bottom" data-reveal>
          <p className="footer-bottom__copy">
            © {new Date().getFullYear()} {PROFILE.name} · B.Tech CSE Portfolio
          </p>
          <button
            type="button"
            className="return-top-btn"
            onClick={onBackToTop}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
