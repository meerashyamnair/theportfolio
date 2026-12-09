import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const figureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const figure = figureRef.current;
    if (!section || !figure) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 981px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        figure,
        { y: -60 },
        {
          y: 240,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'bottom 5%',
            scrub: 1,
          },
        }
      );
    });

    mm.add('(max-width: 980px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        figure,
        { y: -20 },
        {
          y: 55,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'bottom 15%',
            scrub: 1,
          },
        }
      );
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section id="portfolio-intro" className="hero-section" ref={sectionRef}>
      <div className="hero-backdrop" aria-hidden="true">
        <div className="hero-backdrop__grid" />
        <div className="hero-backdrop__glow" />
      </div>

      <div className="container hero-container">
        <div className="hero-layout">
          <div className="hero-text-col">
            <div className="hero-eyebrow" data-reveal>
              <span className="hero-eyebrow__dot" aria-hidden="true" />
              <span>{PROFILE.role}</span>
            </div>

            <h1 className="hero-name" data-reveal>
              {PROFILE.name}
            </h1>

            <p className="hero-tagline" data-reveal>
              “{PROFILE.tagline}”
            </p>

            <p className="hero-supporting" data-reveal>
              {PROFILE.supportingText}
            </p>

            <div className="hero-meta" data-reveal>
              <div className="hero-meta__item">
                <span className="hero-meta__label">Institution</span>
                <span className="hero-meta__value">{PROFILE.college}</span>
              </div>
              <div className="hero-meta__divider" aria-hidden="true" />
              <div className="hero-meta__item">
                <span className="hero-meta__label">Academic Standing</span>
                <span className="hero-meta__value">{PROFILE.cgpa}</span>
              </div>
              <div className="hero-meta__divider" aria-hidden="true" />
              <div className="hero-meta__item">
                <span className="hero-meta__label">Core Focus</span>
                <span className="hero-meta__value">{PROFILE.focusStack}</span>
              </div>
            </div>

            <div className="hero-actions" data-reveal>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => onNavigate('projects')}
              >
                <span>Explore My Work</span>
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => onNavigate('contact')}
              >
                <span>Get In Touch</span>
              </button>
            </div>
          </div>

          <div className="hero-visual-col">
            <div className="hero-figure-frame" ref={figureRef}>
              <img
                src="/assets/falling-figure.png"
                alt="Hand-drawn charcoal illustration of a falling winged figure"
                className="hero-figure-img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
