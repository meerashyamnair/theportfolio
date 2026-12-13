import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react';
import { CreationCanvas } from './components/CreationCanvas';
import { SignatureSection } from './components/SignatureSection';
import Dither from './components/Dither';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  GithubIcon,
  InstagramIcon,
  Linkedin01Icon,
  Mail01Icon,
} from '@hugeicons/core-free-icons';
import { Navbar } from './components/Navbar';
import FlipCard from './components/FlipCard';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { PersonalPage, ProfessionalPage } from './components/RoutePages';
import { SkillsSection } from './components/SkillsSection';
import { CredentialsSection } from './components/CredentialsSection';
import { ContactSection } from './components/ContactSection';
import { PageEndSignature } from './components/PageEndSignature';

gsap.registerPlugin(ScrollTrigger);

const OBSERVED_SECTIONS = [
  'portfolio-intro',
  'about',
  'skills',
  'projects',
  'experience',
  'contact',
];

const TITLE_ASPECT = 326 / 636;

type AppRoute = '/' | '/professional' | '/personal';
type TransitionDir = 'forward' | 'back' | 'swap';

interface RouteCustom {
  dir: TransitionDir;
  reduced: boolean | null;
}

const ROUTE_VARIANTS = {
  enter: ({ dir, reduced }: RouteCustom) => {
    if (reduced) return { opacity: 0 };
    if (dir === 'forward') return { opacity: 0, x: 72 };
    if (dir === 'back') return { opacity: 0, x: -56 };
    return { opacity: 0 };
  },
  center: ({ dir, reduced }: RouteCustom) => {
    if (reduced) {
      return {
        opacity: 1,
        transition: { duration: 0.2, ease: 'easeInOut' as const },
      };
    }
    if (dir === 'swap') {
      return {
        opacity: 1,
        x: 0,
        transition: { duration: 0.34, delay: 0.08, ease: 'easeInOut' as const },
      };
    }
    return {
      opacity: 1,
      x: 0,
      transition: { duration: 0.62, delay: 0.12, ease: 'easeInOut' as const },
    };
  },
  exit: ({ dir, reduced }: RouteCustom) => {
    if (reduced) {
      return {
        opacity: 0,
        transition: { duration: 0.16, ease: 'easeInOut' as const },
      };
    }
    if (dir === 'forward') {
      return {
        opacity: 0,
        x: -72,
        transition: { duration: 0.42, ease: 'easeInOut' as const },
      };
    }
    if (dir === 'back') {
      return {
        opacity: 0,
        x: 72,
        transition: { duration: 0.38, ease: 'easeInOut' as const },
      };
    }
    return {
      opacity: 0,
      transition: { duration: 0.24, ease: 'easeInOut' as const },
    };
  },
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface LandingViewProps {
  exitScrollYRef: MutableRefObject<number>;
  onNavigateRoute: (nextPath: AppRoute, hashId?: string) => void;
  routeCustom: RouteCustom;
  animateOnMount: boolean;
}

function RouteLandingPane({
  exitScrollYRef,
  onNavigateRoute,
  routeCustom,
  animateOnMount,
}: LandingViewProps) {
  const isPresent = useIsPresent();
  const stageRef = useRef<HTMLElement | null>(null);
  const floatingLogoRef = useRef<HTMLDivElement | null>(null);
  const floatingImgRef = useRef<HTMLImageElement | null>(null);
  const logoSlotRef = useRef<HTMLSpanElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const threadFillRef = useRef<HTMLDivElement | null>(null);
  const ditherWrapRef = useRef<HTMLDivElement | null>(null);

  const progressRef = useRef(0);
  const sigProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const landingTriggersRef = useRef<ScrollTrigger[]>([]);
  const navVisibleRef = useRef(false);
  const ditherActiveRef = useRef(false);

  const [canvasReady, setCanvasReady] = useState(false);
  const [showNavbar, setShowNavbar] = useState(false);
  const [ditherActive, setDitherActive] = useState(false);
  const [ditherMounted, setDitherMounted] = useState(!animateOnMount);
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    if (ditherMounted) return;
    const id = window.setTimeout(() => setDitherMounted(true), 900);
    return () => window.clearTimeout(id);
  }, [ditherMounted]);

  const handleCanvasReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const updateLogoFlight = useCallback((p: number) => {
    const logoEl = floatingLogoRef.current;
    const slotEl = logoSlotRef.current;
    if (!logoEl || !slotEl) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Large centered hero width (~38% on desktop, responsive on mobile)
    const w0 = vw < 640 ? Math.min(300, vw * 0.68) : Math.min(540, Math.max(260, vw * 0.38));
    const h0 = w0 * TITLE_ASPECT;
    const cx0 = vw * 0.5;
    const cy0 = vh * 0.5;

    // Target slot rect inside fixed navbar
    const slotRect = slotEl.getBoundingClientRect();
    const w1 = slotRect.width > 0 ? slotRect.width : 82;
    const cx1 = slotRect.width > 0 ? slotRect.left + slotRect.width * 0.5 : 80;
    const cy1 = slotRect.height > 0 ? slotRect.top + slotRect.height * 0.5 : 32;

    // Scroll-linked transition over p = 0.01 -> 0.22
    const t = smoothstep(0.01, 0.22, p);
    const cx = cx0 + (cx1 - cx0) * t;
    const cy = cy0 + (cy1 - cy0) * t;
    const w = w0 + (w1 - w0) * t;
    const scale = w / w0;

    logoEl.style.width = `${w0}px`;
    logoEl.style.height = `${h0}px`;
    logoEl.style.transform = `translate3d(${cx - w0 * 0.5}px, ${cy - h0 * 0.5}px, 0) scale(${scale})`;
  }, []);

  const navigateTo = useCallback(
    (sectionId: string) => {
      if (sectionId === 'home') {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 1.8 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const target = document.getElementById(sectionId);
      if (!target) {
        if (sectionId === 'projects' || sectionId === 'experience') {
          onNavigateRoute('/professional', sectionId);
        }
        return;
      }

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -68, duration: 1.35 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [onNavigateRoute]
  );

  // Freeze landing scroll choreography cleanly the instant exit begins
  useLayoutEffect(() => {
    if (!isPresent) {
      lenisRef.current?.stop();
      landingTriggersRef.current.forEach((st) => st.kill(false));
      landingTriggersRef.current = [];
    }
  }, [isPresent]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    updateLogoFlight(progressRef.current);

    const handleResize = () => {
      updateLogoFlight(progressRef.current);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);

    const ctx = gsap.context(() => {
      // Subtle entrance on the centered title artwork
      if (floatingImgRef.current) {
        gsap.fromTo(
          floatingImgRef.current,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 1.15, ease: 'power3.out' }
        );
      }

      // 1. Original Creation of Adam sticky scroll-driven zoom-out choreography
      const heroTrigger = ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;

          // Scroll-linked center-to-navbar flight for "the Portfolio" artwork
          updateLogoFlight(p);

          // Fade out initial scroll whisper quickly as user starts pulling back
          if (cueRef.current) {
            const cueAlpha = Math.max(0, 1 - p / 0.045);
            cueRef.current.style.opacity = String(cueAlpha);
          }

          // Subtle edge progress thread appears quietly mid-journey, fades at plateau
          if (threadRef.current && threadFillRef.current) {
            const inZone =
              p < 0.03
                ? p / 0.03
                : p > 0.88
                  ? Math.max(0, 1 - (p - 0.88) / 0.12)
                  : 1;
            threadRef.current.style.opacity = String(inZone * 0.75);
            const zoomFrac = Math.min(1, p / 0.84);
            threadFillRef.current.style.transform = `scaleY(${zoomFrac})`;
          }

          // Synchronize signature drawing directly with scroll progress (p = 0.58 -> 0.87)
          const sigProgress = Math.max(0, Math.min(1, (p - 0.58) / 0.29));
          sigProgressRef.current = sigProgress;

          // Gradual cinematic Dither emergence as visitor enters main portfolio content
          const ditherRaw = Math.max(0, Math.min(1, (p - 0.88) / 0.12));
          const ditherEased = ditherRaw * ditherRaw * (3 - 2 * ditherRaw);
          if (ditherWrapRef.current) {
            ditherWrapRef.current.style.opacity = String(ditherEased * 0.45);
          }
          const shouldRunDither = p >= 0.86;
          if (shouldRunDither !== ditherActiveRef.current) {
            ditherActiveRef.current = shouldRunDither;
            setDitherActive(shouldRunDither);
          }

          // Show navbar bar & links smoothly once the title artwork docks into it
          const shouldShowNav = p >= 0.16;
          if (shouldShowNav !== navVisibleRef.current) {
            navVisibleRef.current = shouldShowNav;
            setShowNavbar(shouldShowNav);
            if (!shouldShowNav) {
              setActiveSection('home');
            }
          }
        },
      });
      landingTriggersRef.current.push(heroTrigger);

      // 2. Portfolio section reveals (all placed cleanly below zoom-stage)
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        const tween = gsap.fromTo(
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
        if (tween.scrollTrigger) {
          landingTriggersRef.current.push(tween.scrollTrigger);
        }
      });

      // 3. Active navbar tracking once inside portfolio sections
      OBSERVED_SECTIONS.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const obsTrigger = ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setActiveSection(id === 'portfolio-intro' ? 'home' : id),
          onEnterBack: () => setActiveSection(id === 'portfolio-intro' ? 'home' : id),
        });
        landingTriggersRef.current.push(obsTrigger);
      });
    });

    ScrollTrigger.refresh();

    return () => {
      landingTriggersRef.current = [];
      window.removeEventListener('resize', handleResize);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [updateLogoFlight]);

  return (
    <motion.div
      className={`app-route-pane ${!isPresent ? 'app-route-pane--exiting' : ''}`}
      custom={routeCustom}
      variants={ROUTE_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      onAnimationComplete={(def) => {
        if (def === 'center') {
          setDitherMounted(true);
          ScrollTrigger.refresh();
        }
      }}
    >
      <div className="portfolio-root">
        <div className="ambient-grain" aria-hidden="true" />
        <div className="portfolio-dither-bg" ref={ditherWrapRef} aria-hidden="true">
          {ditherMounted ? (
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
              paused={!ditherActive || !isPresent}
            />
          ) : null}
        </div>

        <Navbar
          visible={showNavbar}
          activeSection={activeSection}
          onNavigate={navigateTo}
          logoSlotRef={logoSlotRef}
        />

        {/* Scroll-linked floating title artwork: hero center -> navbar brand slot */}
        <div className="floating-portfolio-logo" ref={floatingLogoRef}>
          <img
            ref={floatingImgRef}
            src="/assets/the-portfolio-title.png"
            alt="The Portfolio"
            className="floating-portfolio-logo__img"
          />
        </div>

        <main
          style={
            !isPresent && exitScrollYRef.current > 0
              ? { transform: `translate3d(0, -${exitScrollYRef.current}px, 0)` }
              : undefined
          }
        >
          {/* =======================================================
            STAGE 1: ORIGINAL CREATION OF ADAM SCROLL ZOOM-OUT
           ======================================================= */}
          <section id="home" className="zoom-stage" ref={stageRef}>
            <div className="zoom-viewport">
              <CreationCanvas
                progressRef={progressRef}
                onReady={handleCanvasReady}
              />

              <div
                className="scroll-cue"
                ref={cueRef}
                style={{ opacity: canvasReady ? 1 : 0.85 }}
              >
                <span className="scroll-cue__label">Scroll to pull back</span>
                <span className="scroll-cue__line" aria-hidden="true" />
              </div>

              <div className="zoom-thread" ref={threadRef} aria-hidden="true">
                <div className="zoom-thread__fill" ref={threadFillRef} />
              </div>

              <SignatureSection sigProgressRef={sigProgressRef} />
            </div>
          </section>

          {/* =======================================================
            STAGE 2+: PERSONAL PORTFOLIO (MEERA S NAIR)
           ======================================================= */}
          <div className="portfolio-body">
            <div className="section-rule" />

            <section className="flip-card-section" aria-label="Interactive contact card">
              <span className="flip-card-section__eyebrow" data-reveal>
                00 · Identity &amp; Contact
              </span>
              <div data-reveal>
                <FlipCard
                  axis="y"
                  flipOnClick={true}
                  draggable={true}
                  tilt={true}
                  tiltMax={12}
                  glare={true}
                  glareOpacity={0.65}
                  hoverScale={1.03}
                  perspective={1100}
                  stiffness={170}
                  damping={20}
                  shadow={true}
                  front={
                    <div className="fc-front">
                      <img
                        src="/assets/meera-profile.jpg"
                        alt="Meera S Nair"
                        className="fc-front__photo"
                      />
                      <div className="fc-front__scrim" aria-hidden="true" />
                      <div className="fc-front__grain" aria-hidden="true" />
                      <div className="fc-front__content">
                        <div className="fc-front__top-row">
                          <div>
                            <h2 className="fc-front__name">Meera S Nair</h2>
                            <p className="fc-front__title">Computer Science Student</p>
                          </div>
                        </div>
                        <div className="fc-front__hint">
                          <span>@meerashyamnair</span>
                          <span>Click or drag to flip ↻</span>
                        </div>
                      </div>
                    </div>
                  }
                  back={
                    <div className="fc-back">
                      <div className="fc-back__header">
                        <span className="fc-back__name">Meera S Nair</span>
                        <h2 className="fc-back__heading">Let&apos;s Connect</h2>
                        <p className="fc-back__sub">Find me across the web.</p>
                      </div>

                      <div className="fc-back__links">
                        <a
                          href="mailto:meerasn.csb2428@saintgits.org"
                          className="fc-contact-item"
                        >
                          <div className="fc-contact-item__left">
                            <span className="fc-contact-item__icon" aria-hidden="true">
                              <HugeiconsIcon icon={Mail01Icon} size={17} strokeWidth={1.7} />
                            </span>
                            <div className="fc-contact-item__text">
                              <span className="fc-contact-item__platform">Email</span>
                              <span className="fc-contact-item__handle">
                                meerasn.csb2428@saintgits.org
                              </span>
                            </div>
                          </div>
                          <span className="fc-contact-item__arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>

                        <a
                          href="https://www.instagram.com/meerashyamnair/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fc-contact-item"
                        >
                          <div className="fc-contact-item__left">
                            <span className="fc-contact-item__icon" aria-hidden="true">
                              <HugeiconsIcon icon={InstagramIcon} size={17} strokeWidth={1.7} />
                            </span>
                            <div className="fc-contact-item__text">
                              <span className="fc-contact-item__platform">Instagram</span>
                              <span className="fc-contact-item__handle">@meerashyamnair</span>
                            </div>
                          </div>
                          <span className="fc-contact-item__arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>

                        <a
                          href="https://www.linkedin.com/in/meerashyamnair/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fc-contact-item"
                        >
                          <div className="fc-contact-item__left">
                            <span className="fc-contact-item__icon" aria-hidden="true">
                              <HugeiconsIcon icon={Linkedin01Icon} size={17} strokeWidth={1.7} />
                            </span>
                            <div className="fc-contact-item__text">
                              <span className="fc-contact-item__platform">LinkedIn</span>
                              <span className="fc-contact-item__handle">
                                linkedin.com/in/meerashyamnair
                              </span>
                            </div>
                          </div>
                          <span className="fc-contact-item__arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>

                        <a
                          href="https://github.com/meerashyamnair"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fc-contact-item"
                        >
                          <div className="fc-contact-item__left">
                            <span className="fc-contact-item__icon" aria-hidden="true">
                              <HugeiconsIcon icon={GithubIcon} size={17} strokeWidth={1.7} />
                            </span>
                            <div className="fc-contact-item__text">
                              <span className="fc-contact-item__platform">GitHub</span>
                              <span className="fc-contact-item__handle">
                                github.com/meerashyamnair
                              </span>
                            </div>
                          </div>
                          <span className="fc-contact-item__arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>
                      </div>

                      <div className="fc-back__footer">
                        <span>Kottayam, Kerala</span>
                        <span>Flip back ↺</span>
                      </div>
                    </div>
                  }
                />
              </div>
            </section>

            <div className="container">
              <div className="section-rule" />
            </div>
            <HeroSection onNavigate={navigateTo} />
            <div className="section-rule" />
            <AboutSection onNavigateRoute={onNavigateRoute} />
            <div className="container">
              <div className="section-rule" />
            </div>
            <SkillsSection />
            <div className="container">
              <div className="section-rule" />
            </div>
            <CredentialsSection showProfessional={false} showInterests={true} />
            <div className="section-rule" />
            <ContactSection onBackToTop={() => navigateTo('home')} />
            <PageEndSignature />
          </div>
        </main>
      </div>
    </motion.div>
  );
}

function RouteSubpagePane({
  exitScrollYRef,
  routeCustom,
  animateOnMount,
  renderPage,
}: {
  exitScrollYRef: MutableRefObject<number>;
  routeCustom: RouteCustom;
  animateOnMount: boolean;
  renderPage: (ditherReady: boolean) => ReactNode;
}) {
  const isPresent = useIsPresent();
  const [ditherReady, setDitherReady] = useState(!animateOnMount);

  useEffect(() => {
    if (ditherReady) return;
    const id = window.setTimeout(() => setDitherReady(true), 900);
    return () => window.clearTimeout(id);
  }, [ditherReady]);

  return (
    <motion.div
      className={`app-route-pane ${!isPresent ? 'app-route-pane--exiting' : ''}`}
      custom={routeCustom}
      variants={ROUTE_VARIANTS}
      initial="enter"
      animate="center"
      exit="exit"
      onAnimationComplete={(def) => {
        if (def === 'center') {
          setDitherReady(true);
          ScrollTrigger.refresh();
        }
      }}
    >
      <div
        className="app-route-pane__freeze"
        style={
          !isPresent && exitScrollYRef.current > 0
            ? { transform: `translate3d(0, -${exitScrollYRef.current}px, 0)` }
            : undefined
        }
      >
        {renderPage(ditherReady)}
      </div>
    </motion.div>
  );
}

export function App() {
  const prefersReducedMotion = useReducedMotion();
  const [route, setRoute] = useState<AppRoute>(() => {
    const p = window.location.pathname;
    return p === '/professional' || p === '/personal' ? p : '/';
  });

  const lastRouteRef = useRef<AppRoute>(route);
  const hasNavigatedRef = useRef<boolean>(false);
  const transitionDirRef = useRef<TransitionDir>('forward');
  const exitScrollYRef = useRef<number>(0);
  const pendingHashRef = useRef<string | null>(null);
  const lockRef = useRef<boolean>(false);
  const lockTimerRef = useRef<number | null>(null);

  if (route !== lastRouteRef.current) {
    hasNavigatedRef.current = true;
    const prev = lastRouteRef.current;
    if (prev === '/' && route !== '/') {
      transitionDirRef.current = 'forward';
    } else if (prev !== '/' && route === '/') {
      transitionDirRef.current = 'back';
    } else {
      transitionDirRef.current = 'swap';
    }
    lastRouteRef.current = route;
  }

  const navigateRoute = useCallback(
    (nextPath: AppRoute, hashId?: string) => {
      if (nextPath === route || lockRef.current) return;
      exitScrollYRef.current = window.scrollY;
      pendingHashRef.current = hashId ?? null;

      lockRef.current = true;
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      lockTimerRef.current = window.setTimeout(() => {
        lockTimerRef.current = null;
        lockRef.current = false;
      }, 760);

      const targetUrl = hashId ? `${nextPath}#${hashId}` : nextPath;
      if (window.location.pathname + window.location.hash !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
      setRoute(nextPath);
    },
    [route]
  );

  useEffect(() => {
    const prevRestoration =
      'scrollRestoration' in window.history ? window.history.scrollRestoration : undefined;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const onPopState = () => {
      exitScrollYRef.current = window.scrollY;
      pendingHashRef.current = window.location.hash.replace(/^#/, '') || null;
      const p = window.location.pathname;
      setRoute(p === '/professional' || p === '/personal' ? p : '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (prevRestoration && 'scrollRestoration' in window.history) {
        window.history.scrollRestoration = prevRestoration;
      }
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (!pendingHashRef.current) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [route]);

  const routeCustom: RouteCustom = {
    dir: transitionDirRef.current,
    reduced: prefersReducedMotion,
  };

  return (
    <div className="app-route-stage">
      <AnimatePresence mode="sync" custom={routeCustom} initial={false}>
        {route === '/' ? (
          <RouteLandingPane
            key="route-home"
            exitScrollYRef={exitScrollYRef}
            onNavigateRoute={navigateRoute}
            routeCustom={routeCustom}
            animateOnMount={hasNavigatedRef.current}
          />
        ) : route === '/professional' ? (
          <RouteSubpagePane
            key="route-professional"
            exitScrollYRef={exitScrollYRef}
            routeCustom={routeCustom}
            animateOnMount={hasNavigatedRef.current}
            renderPage={(ditherReady) => (
              <ProfessionalPage
                onBack={() => navigateRoute('/')}
                onSwitch={() => navigateRoute('/personal')}
                ditherReady={ditherReady}
              />
            )}
          />
        ) : (
          <RouteSubpagePane
            key="route-personal"
            exitScrollYRef={exitScrollYRef}
            routeCustom={routeCustom}
            animateOnMount={hasNavigatedRef.current}
            renderPage={(ditherReady) => (
              <PersonalPage
                onBack={() => navigateRoute('/')}
                onSwitch={() => navigateRoute('/professional')}
                ditherReady={ditherReady}
              />
            )}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
