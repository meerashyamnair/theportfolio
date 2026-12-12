import { useEffect, useRef, useState } from 'react';
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import Dither from './Dither';
import ReflectiveCard from './ReflectiveCard';
import CardSwap, { Card } from './CardSwap';
import Bookshelf from './Bookshelf';
import {
  ABOUT_PILLARS,
  CERTIFICATIONS,
  EXPERIENCES,
  FAVORITE_ALBUMS,
  FAVORITE_BOOKS,
  FAVORITE_MOVIES,
  FavoriteMovie,
  PROFILE,
  PROJECTS,
} from '../data/portfolioData';

interface SubPageProps {
  onBack: () => void;
  onSwitch: () => void;
}

function SubPageDither() {
  return (
    <div
      className="subpage-dither-bg"
      style={{ opacity: 0.45 }}
      aria-hidden="true"
    >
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
    </div>
  );
}

export function ProfessionalPage({ onBack, onSwitch }: SubPageProps) {
  return (
    <div className="editorial-subpage">
      <div className="ambient-grain" aria-hidden="true" />
      <SubPageDither />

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

          <section className="editorial-subpage__section">
            <h2 className="editorial-subpage__h2">
              Selected Systems ({PROJECTS.length})
            </h2>
            <div className="subpage-grid-2">
              {PROJECTS.map((proj) => (
                <article key={proj.id} className="subpage-card">
                  <div className="project-card__meta">
                    <span className="project-card__num">{proj.number}</span>
                    <span className="project-card__domain">{proj.domain}</span>
                  </div>
                  <h3 className="subpage-card__title">{proj.title}</h3>
                  <p className="subpage-card__text">{proj.description}</p>
                  <div className="project-card__tech">
                    {proj.technologies.map((t) => (
                      <span key={t} className="tech-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="editorial-subpage__section">
            <h2 className="editorial-subpage__h2">
              Experience &amp; Certifications ({CERTIFICATIONS.length})
            </h2>
            <div className="subpage-grid-2">
              {EXPERIENCES.map((exp) => (
                <article key={exp.id} className="subpage-card">
                  <span className="timeline-item__period">{exp.period}</span>
                  <h3 className="subpage-card__title">
                    {exp.organization} — {exp.role}
                  </h3>
                  <ul className="timeline-item__list">
                    {exp.highlights.slice(0, 3).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        </div>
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

function AlbumCoverImage({
  src,
  title,
  artist,
}: {
  src: string;
  title: string;
  artist: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="album-swap-card__fallback"
        role="img"
        aria-label={`${title} by ${artist} album cover`}
      >
        <span className="album-swap-card__fallback-artist">{artist}</span>
        <span className="album-swap-card__fallback-title">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} by ${artist} album cover`}
      className="album-swap-card__cover"
      loading="lazy"
      draggable={false}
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

export function PersonalPage({ onBack, onSwitch }: SubPageProps) {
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
      <SubPageDither />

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

            {/* Category 2: Favorite Albums (CardSwap) */}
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
                  Drag, click a card behind, or use arrow keys to cycle
                </p>
              </div>

              <div className="favorites-cardswap-stage">
                <CardSwap
                  width={gridMode === 'mobile' ? 265 : 340}
                  height={gridMode === 'mobile' ? 375 : 460}
                  cardDistance={gridMode === 'mobile' ? 14 : 22}
                  verticalDistance={gridMode === 'mobile' ? 15 : 20}
                  delay={4000}
                  pauseOnHover={true}
                  skewAmount={gridMode === 'mobile' ? 2 : 3}
                >
                  {FAVORITE_ALBUMS.map((album, idx) => (
                    <Card key={album.title} customClass="album-swap-card">
                      <div className="album-swap-card__cover-wrap">
                        <AlbumCoverImage
                          src={album.coverUrl}
                          title={album.title}
                          artist={album.artist}
                        />
                      </div>
                      <div className="album-swap-card__footer">
                        <div className="album-swap-card__text">
                          <h4 className="album-swap-card__title">
                            {album.title}
                          </h4>
                          <p className="album-swap-card__artist">
                            {album.artist}
                          </p>
                        </div>
                        <span className="album-swap-card__index">
                          {String(idx + 1).padStart(2, '0')} /{' '}
                          {String(FAVORITE_ALBUMS.length).padStart(2, '0')}
                        </span>
                      </div>
                    </Card>
                  ))}
                </CardSwap>
              </div>
            </div>

            {/* Category 3: Favorite Books (Interactive 3D Bookshelf) */}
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

              <Bookshelf
                books={FAVORITE_BOOKS}
                booksPerShelf={6}
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
