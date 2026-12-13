import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  motion,
  MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import Dither from './Dither';
import ReflectiveCard from './ReflectiveCard';
import AlbumRail from './AlbumRail';
import Bookshelf from './Bookshelf';
import { ProjectsSection } from './ProjectsSection';
import { ExperienceSection } from './ExperienceSection';
import { CredentialsSection } from './CredentialsSection';
import {
  ABOUT_PILLARS,
  FAVORITE_ALBUMS,
  FAVORITE_BOOKS,
  FAVORITE_MOVIES,
  FavoriteMovie,
  PROFILE,
} from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface SubPageProps {
  onBack: () => void;
  onSwitch: () => void;
  ditherReady?: boolean;
}

function SubPageDither({ ready = true }: { ready?: boolean }) {
  return (
    <div
      className="subpage-dither-bg"
      style={{
        opacity: ready ? 0.45 : 0,
        transition: 'opacity 0.45s ease',
      }}
      aria-hidden="true"
    >
      {ready ? (
        <Dither
          waveColor="#858585"
          backgroundColor="transparent"
          ditherMode="bayer"
          colorNum={5}
          pixelSize={3}
          waveSpeed={0.025}
          waveFrequency={2.5}
          waveAmplitude={0.2}
          contrast={0.75}
          brightness={-0.03}
          enableMouseInteraction={true}
          mouseEffect="ripple"
          mouseRadius={0.45}
          mouseStrength={0.7}
          trail={0.4}
          clickRipple={true}
          paused={false}
        />
      ) : null}
    </div>
  );
}

export function ProfessionalPage({
  onBack,
  onSwitch,
  ditherReady = true,
}: SubPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, root);

    ScrollTrigger.refresh();

    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId) {
      requestAnimationFrame(() => {
        document
          .getElementById(hashId)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div className="editorial-subpage" ref={pageRef}>
      <div className="ambient-grain" aria-hidden="true" />
      <SubPageDither ready={ditherReady} />

      <header className="editorial-subpage__nav">
        <button type="button" className="subpage-btn" onClick={onBack}>
          <span aria-hidden="true">←</span>
          <span>Back to Portfolio</span>
        </button>

        <span className="editorial-subpage__crumb">
          01 · Professional Perspective
        </span>

        <button type="button" className="subpage-btn" onClick={onSwitch}>
          <span>Personal Side</span>
          <span aria-hidden="true">→</span>
        </button>
      </header>

      <main className="editorial-subpage__main">
        <div className="container">
          <motion.div
            className="editorial-subpage__hero"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="editorial-subpage__hero-text">
              <span className="section-number">
                {PROFILE.college} · {PROFILE.cgpa}
              </span>
              <h1 className="editorial-subpage__title">PROFESSIONAL</h1>
              <p className="editorial-subpage__lead">
                The engineer, the builder, and the problem solver. Focused on
                AI-assisted software, database-driven platforms, and
                human-centered systems.
              </p>
            </div>

            <div className="editorial-subpage__hero-art">
              <img
                src="/assets/portrait-professional.png"
                alt="Meera S Nair professional portrait"
                className="editorial-subpage__portrait"
              />
            </div>
          </motion.div>

          <section className="editorial-subpage__section">
            <h2 className="editorial-subpage__h2">Core Engineering Focus</h2>
            <div className="subpage-grid-3">
              {ABOUT_PILLARS.map((p) => (
                <article key={p.code} className="pillar-card">
                  <div className="pillar-card__head">
                    <span className="pillar-card__code">{p.code}</span>
                    <h3 className="pillar-card__title">{p.title}</h3>
                  </div>
                  <p className="pillar-card__detail">{p.detail}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <div className="container" style={{ marginTop: 'clamp(3rem, 7vh, 5rem)' }}>
          <div className="section-rule" />
        </div>
        <ProjectsSection />

        <div className="container">
          <div className="section-rule" />
        </div>
        <ExperienceSection />

        <div className="container">
          <div className="section-rule" />
        </div>
        <CredentialsSection showProfessional={true} showInterests={false} />
      </main>
    </div>
  );
}

function MoviePosterImage({
  src,
  title,
  year,
}: {
  src: string;
  title: string;
  year: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="reflective-movie__fallback" role="img" aria-label={`${title} (${year}) poster placeholder`}>
        <span className="reflective-movie__fallback-year">{year}</span>
        <span className="reflective-movie__fallback-title">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} (${year}) theatrical poster`}
      className="reflective-movie__poster"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

type MovieGridMode = 'desktop' | 'tablet' | 'mobile';

function getMovieGridMode(): MovieGridMode {
  if (typeof window === 'undefined') return 'desktop';
  if (window.matchMedia('(max-width: 560px)').matches) return 'mobile';
  if (window.matchMedia('(max-width: 980px)').matches) return 'tablet';
  return 'desktop';
}

const DESKTOP_START_X = ['138%', '46%', '-46%', '-138%'];
const DESKTOP_START_Y = [22, 6, 6, 22];
const TABLET_START_X = ['48%', '-48%', '48%', '-48%'];

interface ScrollMovieCardProps {
  movie: FavoriteMovie;
  index: number;
  mode: MovieGridMode;
  prefersReducedMotion: boolean | null;
  progress: MotionValue<number>;
}

function ScrollMovieCard({
  movie,
  index,
  mode,
  prefersReducedMotion,
  progress,
}: ScrollMovieCardProps) {
  const startX = prefersReducedMotion
    ? '0%'
    : mode === 'desktop'
      ? (DESKTOP_START_X[index] ?? '0%')
      : mode === 'tablet'
        ? (TABLET_START_X[index] ?? '0%')
        : '0%';

  const startY = prefersReducedMotion
    ? 0
    : mode === 'desktop'
      ? (DESKTOP_START_Y[index] ?? 0)
      : mode === 'mobile'
        ? 24 + index * 6
        : 14;

  const startScale = prefersReducedMotion ? 1 : 0.85;
  const startOpacity = prefersReducedMotion ? 1 : 0.42;

  const x = useTransform(progress, [0, 1], [startX, '0%']);
  const y = useTransform(progress, [0, 1], [startY, 0]);
  const scale = useTransform(progress, [0, 1], [startScale, 1]);
  const opacity = useTransform(progress, [0, 1], [startOpacity, 1]);

  return (
    <motion.div
      className={`reflective-movie-slot reflective-movie-slot--${index}`}
      style={{ x, y, scale, opacity }}
    >
      <ReflectiveCard
        className="reflective-movie-card"
        radius={14}
        blurStrength={10}
        metalness={0.82}
        roughness={0.26}
        glareOpacity={0.22}
        tiltStrength={10}
        hoverScale={1.025}
        overlayColor="rgba(18, 16, 14, 0.78)"
      >
        <article className="reflective-movie__body">
          <div className="reflective-movie__poster-wrap">
            <MoviePosterImage
              src={movie.posterUrl}
              title={movie.title}
              year={movie.year}
            />
          </div>
          <div className="reflective-movie__footer">
            <h4 className="reflective-movie__title">{movie.title}</h4>
            <span className="reflective-movie__year">{movie.year}</span>
          </div>
        </article>
      </ReflectiveCard>
    </motion.div>
  );
}

const LIGHT_MOTES = [
  { left: '24%', top: '58%', size: 9, rise: 1 },
  { left: '34%', top: '44%', size: 6, rise: 1.25 },
  { left: '42%', top: '62%', size: 11, rise: 0.9 },
  { left: '49%', top: '52%', size: 14, rise: 1.3 },
  { left: '55%', top: '46%', size: 8, rise: 1.1 },
  { left: '62%', top: '60%', size: 10, rise: 1.2 },
  { left: '70%', top: '48%', size: 7, rise: 0.95 },
  { left: '38%', top: '36%', size: 5, rise: 1.35 },
  { left: '58%', top: '35%', size: 6, rise: 1.28 },
];

function BooksToSkyShowcase({
  prefersReducedMotion,
}: {
  prefersReducedMotion: boolean | null;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [booksInteractive, setBooksInteractive] = useState(true);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const shouldInteract = latest < 0.42;
    setBooksInteractive((prev) => (prev === shouldInteract ? prev : shouldInteract));
  });

  // 1. Favorite Books heading lifts and clears as morph begins
  const headOpacity = useTransform(scrollYProgress, [0.05, 0.24], [1, 0]);
  const headY = useTransform(scrollYProgress, [0.05, 0.24], [0, -28]);

  // 2. Bookshelf shrinks and softens after books dissolve into light
  const shelfScale = useTransform(scrollYProgress, [0.08, 0.58], [1, 0.58]);
  const shelfY = useTransform(scrollYProgress, [0.08, 0.58], [0, -20]);
  const shelfOpacity = useTransform(scrollYProgress, [0.36, 0.62], [1, 0]);

  // 3. Deep cobalt-blue sky + center solar bloom emerge behind dissolving bookshelf
  const skyOpacity = useTransform(scrollYProgress, [0.14, 0.58], [0, 1]);
  const solarOpacity = useTransform(
    scrollYProgress,
    [0.16, 0.44, 0.84],
    [0, 0.92, 0.25]
  );
  const solarScale = useTransform(scrollYProgress, [0.16, 0.84], [0.55, 1.45]);

  // 4. Luminous light motes drifting up from the dissolving pages
  const motesOpacity = useTransform(
    scrollYProgress,
    [0.16, 0.36, 0.66],
    [0, 0.88, 0]
  );
  const motesY = useTransform(scrollYProgress, [0.16, 0.68], [32, -88]);

  // 5. Uploaded anime image emerges from center and expands edge-to-edge
  const animeOpacity = useTransform(scrollYProgress, [0.32, 0.56], [0, 1]);
  const animeClip = useTransform(
    scrollYProgress,
    [0.32, 0.86],
    ['inset(30% 34% 30% 34% round 28px)', 'inset(0% 0% 0% 0% round 0px)']
  );
  const animeFrameScale = useTransform(scrollYProgress, [0.32, 0.88], [0.72, 1]);
  const animeImgScale = useTransform(scrollYProgress, [0.32, 0.92], [1.14, 1]);

  if (prefersReducedMotion) {
    return (
      <div className="books-sky-reduced">
        <div className="container">
          <div className="favorites-group favorites-group--books">
            <div className="favorites-group__head favorites-group__head--centered">
              <span className="favorites-group__eyebrow">03 · Reading</span>
              <h3 className="favorites-group__title">
                <svg
                  className="favorites-group__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
                  <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
                </svg>
                <span>Favorite Books</span>
              </h3>
              <p className="favorites-albums-hint">
                Click any spine to pull it from the shelf and inspect the cover
              </p>
            </div>

            <Bookshelf books={FAVORITE_BOOKS} booksPerShelf={6} />
          </div>
        </div>

        <motion.div
          className="books-sky-reduced__scene"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
        >
          <img
            src="/assets/favorites/anime-sky.jpg"
            alt="Sunlit blue sky horizon"
            className="books-sky__image"
            loading="eager"
            decoding="async"
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div ref={stageRef} className="books-sky-stage">
      <div className="books-sky-sticky">
        {/* Emerging deep blue sky backdrop */}
        <motion.div
          className="books-sky__atmosphere"
          style={{ opacity: skyOpacity }}
          aria-hidden="true"
        />

        {/* Radiant central light connecting dissolving pages to the sky flare */}
        <motion.div
          className="books-sky__solar"
          style={{ opacity: solarOpacity, scale: solarScale }}
          aria-hidden="true"
        />

        {/* Luminous page-light motes rising as books dissolve */}
        <motion.div
          className="books-sky__motes"
          style={{ opacity: motesOpacity, y: motesY }}
          aria-hidden="true"
        >
          {LIGHT_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="books-sky__mote"
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
              }}
            />
          ))}
        </motion.div>

        {/* Uploaded anime image expanding from center to full-bleed viewport */}
        <motion.div
          className="books-sky__frame"
          style={{
            opacity: animeOpacity,
            clipPath: animeClip,
            scale: animeFrameScale,
          }}
        >
          <motion.img
            src="/assets/favorites/anime-sky.jpg"
            alt="Sunlit blue sky horizon"
            className="books-sky__image"
            style={{ scale: animeImgScale }}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </motion.div>

        {/* Favorite Books heading + interactive 2-row bookshelf */}
        <div
          className="books-sky__shelf-layer"
          style={{ pointerEvents: booksInteractive ? 'auto' : 'none' }}
        >
          <div className="container">
            <motion.div
              className="favorites-group__head favorites-group__head--centered"
              style={{ opacity: headOpacity, y: headY }}
            >
              <span className="favorites-group__eyebrow">03 · Reading</span>
              <h3 className="favorites-group__title">
                <svg
                  className="favorites-group__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
                  <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
                </svg>
                <span>Favorite Books</span>
              </h3>
              <p className="favorites-albums-hint">
                Click any spine to pull it from the shelf and inspect the cover
              </p>
            </motion.div>

            <motion.div
              style={{
                scale: shelfScale,
                y: shelfY,
                opacity: shelfOpacity,
              }}
            >
              <Bookshelf
                books={FAVORITE_BOOKS}
                booksPerShelf={6}
                morphProgress={scrollYProgress}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PersonalPage({
  onBack,
  onSwitch,
  ditherReady = true,
}: SubPageProps) {
  const moviesGridRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [gridMode, setGridMode] = useState<MovieGridMode>(getMovieGridMode);

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 560px)');
    const tabletMq = window.matchMedia('(max-width: 980px)');
    const update = () => setGridMode(getMovieGridMode());

    mobileMq.addEventListener('change', update);
    tabletMq.addEventListener('change', update);
    return () => {
      mobileMq.removeEventListener('change', update);
      tabletMq.removeEventListener('change', update);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: moviesGridRef,
    offset: ['start 0.94', 'center 0.56'],
  });
  return (
    <div className="editorial-subpage">
      <div className="ambient-grain" aria-hidden="true" />
      <SubPageDither ready={ditherReady} />

      <header className="editorial-subpage__nav">
        <button type="button" className="subpage-btn" onClick={onBack}>
          <span aria-hidden="true">←</span>
          <span>Back to Portfolio</span>
        </button>

        <span className="editorial-subpage__crumb">
          02 · Personal Perspective
        </span>

        <button type="button" className="subpage-btn" onClick={onSwitch}>
          <span>Professional Side</span>
          <span aria-hidden="true">→</span>
        </button>
      </header>

      <main className="editorial-subpage__main">
        <div className="container">
          <motion.div
            className="editorial-subpage__hero"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="editorial-subpage__hero-text">
              <span className="section-number">
                {PROFILE.location} · Creative &amp; Community
              </span>
              <h1 className="editorial-subpage__title">PERSONAL</h1>
              <p className="editorial-subpage__lead">
                The person beyond the pixels, projects, and code — exploring
                visual storytelling, campus media, and community initiatives.
              </p>
            </div>

            <div className="editorial-subpage__hero-art">
              <img
                src="/assets/portrait-personal.png"
                alt="Meera S Nair personal portrait"
                className="editorial-subpage__portrait"
              />
            </div>
          </motion.div>

          <section
            className="editorial-subpage__section favorites-section"
            aria-labelledby="my-favorites-heading"
          >
            <div className="favorites-header">
              <span className="section-number">01 · Personal Taste</span>
              <h2 id="my-favorites-heading" className="editorial-subpage__h2">
                My Favorites
              </h2>
              <p className="favorites-lead">
                Films that linger and albums kept on heavy rotation.
              </p>
            </div>

            {/* Category 1: Favorite Movies */}
            <div className="favorites-group">
              <div className="favorites-group__head">
                <span className="favorites-group__eyebrow">01 · Cinema</span>
                <h3 className="favorites-group__title">
                  <svg
                    className="favorites-group__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <rect x="2.75" y="4.75" width="18.5" height="14.5" rx="2" />
                    <path d="M7 4.75v14.5M17 4.75v14.5M2.75 9.5H7M2.75 14.5H7M17 9.5h4.25M17 14.5h4.25" />
                  </svg>
                  <span>Favorite Movies</span>
                </h3>
              </div>

              <div ref={moviesGridRef} className="favorites-movies-grid">
                {FAVORITE_MOVIES.map((movie, idx) => (
                  <ScrollMovieCard
                    key={movie.title}
                    movie={movie}
                    index={idx}
                    mode={gridMode}
                    prefersReducedMotion={prefersReducedMotion}
                    progress={scrollYProgress}
                  />
                ))}
              </div>
            </div>

            {/* Category 2: Favorite Albums (Interactive Vinyl Album Rail) */}
            <div className="favorites-group favorites-group--albums">
              <div className="favorites-group__head favorites-group__head--centered">
                <span className="favorites-group__eyebrow">02 · Listening</span>
                <h3 className="favorites-group__title">
                  <svg
                    className="favorites-group__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M4 13a8 8 0 0 1 16 0" />
                    <rect x="3" y="13" width="4" height="7" rx="1.75" />
                    <rect x="17" y="13" width="4" height="7" rx="1.75" />
                  </svg>
                  <span>Favorite Albums</span>
                </h3>
                <p className="favorites-albums-hint">
                  Drag, swipe, or click any sleeve to spin a preview
                </p>
              </div>

              <AlbumRail albums={FAVORITE_ALBUMS} autoplayMs={4000} />
            </div>
          </section>
        </div>

        {/* Category 3: Favorite Books -> Pinned Scroll Morph into Uploaded Anime Sky */}
        <section aria-label="Favorite Books and Horizon Transition">
          <div className="container">
            <div className="books-sky-divider" aria-hidden="true" />
          </div>
          <BooksToSkyShowcase prefersReducedMotion={prefersReducedMotion} />
        </section>
      </main>
    </div>
  );
}
