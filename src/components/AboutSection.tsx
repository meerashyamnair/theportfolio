import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ABOUT_PARAGRAPHS, ABOUT_PILLARS, PROFILE } from '../data/portfolioData';

interface AboutSectionProps {
  onNavigateRoute: (path: '/professional' | '/personal') => void;
}

export function AboutSection({ onNavigateRoute }: AboutSectionProps) {
  const splitRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Scroll-linked horizontal entrance: portraits start partially outside screen
  // edges and progressively slide into position as the user scrolls toward #about.
  const { scrollYProgress } = useScroll({
    target: splitRef,
    offset: ['start end', 'center 0.56'],
  });

  const leftPortraitX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['-38%', '0%']
  );

  const rightPortraitX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['38%', '0%']
  );

  const handleRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: '/professional' | '/personal'
  ) => {
    e.preventDefault();
    onNavigateRoute(path);
  };

  return (
    <section id="about" className="section-block about-section">
      {/* 1-4. Profile Heading, "A Little About Me", Bio Paragraphs, Facts & Three Focus Areas */}
      <div className="container">
        <div className="profile-intro-header" data-reveal>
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

      {/* 5. PROFESSIONAL / PERSONAL Two-Portrait Interactive Section */}
      <div ref={splitRef} className="profile-dual-split">
        {/* LEFT SIDE — PROFESSIONAL */}
        <a
          href="/professional"
          onClick={(e) => handleRouteClick(e, '/professional')}
          className="profile-side profile-side--left"
          aria-label="Professional — The engineer, the builder, and the problem solver"
        >
          {/* Scroll wrapper: keeps scroll translateX independent from hover scale */}
          <motion.div
            className="profile-side__portrait-col"
            style={{ x: leftPortraitX }}
          >
            <img
              src="/assets/portrait-professional.png"
              alt="Professional portrait facing right"
              className="profile-side__portrait profile-side__portrait--left"
            />
          </motion.div>

          <motion.div
            className="profile-side__text-col profile-side__text-col--left"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="profile-side__eyebrow">01 · Perspective</span>
            <h3 className="profile-side__heading">PROFESSIONAL</h3>
            <p className="profile-side__desc">
              The engineer, the builder, and the problem solver.
            </p>
            <span className="profile-side__cta">
              <span className="profile-side__cta-label">
                Explore Professional Side
              </span>
              <span className="profile-side__arrow" aria-hidden="true">
                →
              </span>
            </span>
          </motion.div>
        </a>

        <div className="profile-dual-divider" aria-hidden="true" />

        {/* RIGHT SIDE — PERSONAL */}
        <a
          href="/personal"
          onClick={(e) => handleRouteClick(e, '/personal')}
          className="profile-side profile-side--right"
          aria-label="Personal — The person beyond the pixels, projects, and code"
        >
          <motion.div
            className="profile-side__text-col profile-side__text-col--right"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="profile-side__eyebrow">02 · Perspective</span>
            <h3 className="profile-side__heading">PERSONAL</h3>
            <p className="profile-side__desc">
              The person beyond the pixels, projects, and code.
            </p>
            <span className="profile-side__cta">
              <span className="profile-side__cta-label">
                Explore Personal Side
              </span>
              <span className="profile-side__arrow" aria-hidden="true">
                →
              </span>
            </span>
          </motion.div>

          {/* Scroll wrapper: keeps scroll translateX independent from hover scale */}
          <motion.div
            className="profile-side__portrait-col"
            style={{ x: rightPortraitX }}
          >
            <img
              src="/assets/portrait-personal.png"
              alt="Personal portrait facing left"
              className="profile-side__portrait profile-side__portrait--right"
            />
          </motion.div>
        </a>
      </div>
    </section>
  );
}
