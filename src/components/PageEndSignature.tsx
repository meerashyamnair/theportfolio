import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SIGNATURE_DOT_PATH, SIGNATURE_MAIN_PATH } from './SignatureSection';

interface SignatureLetterSpec {
  char: string;
  x1: number;
  x2: number;
  image: string;
  alt: string;
  objectPosition?: string;
}

const SIG_VIEWBOX_W = 1024;

// Pixel-aligned x-spans and curated character portraits for "meerashyamnair"
const SIGNATURE_LETTERS: SignatureLetterSpec[] = [
  { char: 'm', x1: 24, x2: 180, image: '/assets/signature-chars/01-m-maki-zenin.png', alt: 'Maki Zenin', objectPosition: '50% 42%' },
  { char: 'e', x1: 180, x2: 232, image: '/assets/signature-chars/02-e-eren-yeager.png', alt: 'Eren Yeager', objectPosition: '42% 38%' },
  { char: 'e', x1: 232, x2: 278, image: '/assets/signature-chars/03-e-erwin-smith.png', alt: 'Erwin Smith', objectPosition: '50% 35%' },
  { char: 'r', x1: 278, x2: 336, image: '/assets/signature-chars/04-r-rhysand.png', alt: 'Rhysand', objectPosition: '42% 30%' },
  { char: 'a', x1: 336, x2: 400, image: '/assets/signature-chars/05-a-arthur-morgan.png', alt: 'Arthur Morgan', objectPosition: '52% 28%' },
  { char: 's', x1: 400, x2: 434, image: '/assets/signature-chars/06-s-simba.webp', alt: 'Simba', objectPosition: '50% 20%' },
  { char: 'h', x1: 434, x2: 514, image: '/assets/signature-chars/07-h-harry-styles.jpg', alt: 'Harry Styles', objectPosition: '50% 12%' },
  { char: 'y', x1: 514, x2: 558, image: '/assets/signature-chars/08-y-yelena-belova.jpg', alt: 'Yelena Belova (Marvel)', objectPosition: '50% 18%' },
  { char: 'a', x1: 558, x2: 614, image: '/assets/signature-chars/09-a-aaron-warner.webp', alt: 'Aaron Warner', objectPosition: '50% 24%' },
  { char: 'm', x1: 614, x2: 744, image: '/assets/signature-chars/10-m-miles-morales.webp', alt: 'Miles Morales', objectPosition: '50% 22%' },
  { char: 'n', x1: 744, x2: 826, image: '/assets/signature-chars/11-n-toothless.webp', alt: 'Night Fury (Toothless)', objectPosition: '52% 28%' },
  { char: 'a', x1: 826, x2: 890, image: '/assets/signature-chars/12-a-anakin-skywalker.webp', alt: 'Anakin Skywalker', objectPosition: '50% 14%' },
  { char: 'i', x1: 890, x2: 948, image: '/assets/signature-chars/13-i-tony-stark.jpg', alt: 'Tony Stark', objectPosition: '50% 14%' },
  { char: 'r', x1: 948, x2: 1004, image: '/assets/signature-chars/14-r-ryland-grace.jpg', alt: 'Ryland Grace', objectPosition: '50% 20%' },
];

/**
 * Renders the user's signature asset at the very bottom of the webpage,
 * revealing only once scrolled to the bottom and offering an interactive
 * floating image preview anchored above each individual hovered/tapped letter.
 */
export function PageEndSignature() {
  const uid = useId().replace(/:/g, '');
  const filterId = `end-sig-gold-${uid}`;
  const hoverFilterId = `end-sig-glow-${uid}`;
  const maskId = `end-sig-mask-${uid}`;
  const clipId = `end-sig-hover-clip-${uid}`;

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const mainPathRef = useRef<SVGPathElement | null>(null);
  const dotPathRef = useRef<SVGPathElement | null>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const activeIdx = pinnedIdx ?? hoveredIdx;
  const activeLetter = activeIdx !== null ? SIGNATURE_LETTERS[activeIdx] : null;

  useEffect(() => {
    const wrap = wrapRef.current;
    const slot = slotRef.current;
    const mainPath = mainPathRef.current;
    const dotPath = dotPathRef.current;
    if (!wrap || !slot || !mainPath || !dotPath) return;

    const mainLen = mainPath.getTotalLength();
    const dotLen = dotPath.getTotalLength();
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const resetHidden = () => {
      gsap.killTweensOf([slot, mainPath, dotPath]);
      gsap.set(slot, { opacity: 0, y: reduceMotion ? 0 : 14 });
      gsap.set(mainPath, {
        strokeDasharray: mainLen,
        strokeDashoffset: reduceMotion ? 0 : mainLen,
      });
      gsap.set(dotPath, {
        strokeDasharray: dotLen,
        strokeDashoffset: reduceMotion ? 0 : dotLen,
      });
    };

    resetHidden();

    let revealed = false;

    const playReveal = () => {
      if (revealed) return;
      revealed = true;
      gsap.killTweensOf([slot, mainPath, dotPath]);

      if (reduceMotion) {
        gsap.set(slot, { opacity: 1, y: 0 });
        gsap.set([mainPath, dotPath], { strokeDashoffset: 0 });
        return;
      }

      const tl = gsap.timeline();
      tl.to(slot, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: 'power2.out',
      })
        .to(
          mainPath,
          {
            strokeDashoffset: 0,
            duration: 1.45,
            ease: 'power1.inOut',
          },
          0.08
        )
        .to(
          dotPath,
          {
            strokeDashoffset: 0,
            duration: 0.22,
            ease: 'power2.out',
          },
          1.45
        );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        const scrolledPastHero = window.scrollY > 120;
        if (entry.isIntersecting && scrolledPastHero) {
          playReveal();
        } else if (
          !entry.isIntersecting &&
          revealed &&
          entry.boundingClientRect.top >= window.innerHeight * 0.95
        ) {
          revealed = false;
          setHoveredIdx(null);
          setPinnedIdx(null);
          resetHidden();
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(wrap);

    return () => {
      observer.disconnect();
      gsap.killTweensOf([slot, mainPath, dotPath]);
    };
  }, []);

  // Dismiss touch/pinned popup when tapping outside or pressing Escape
  useEffect(() => {
    if (pinnedIdx === null) return;

    const handleDocPointerDown = (e: PointerEvent) => {
      if (slotRef.current && !slotRef.current.contains(e.target as Node)) {
        setPinnedIdx(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinnedIdx(null);
        setHoveredIdx(null);
      }
    };

    document.addEventListener('pointerdown', handleDocPointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleDocPointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pinnedIdx]);

  const activeCenterPct = activeLetter
    ? (((activeLetter.x1 + activeLetter.x2) * 0.5) / SIG_VIEWBOX_W) * 100
    : 50;

  return (
    <div
      ref={wrapRef}
      className="page-end-signature"
      aria-label="Signature of Meera S Nair"
    >
      <div
        className="page-end-signature__slot"
        ref={slotRef}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Floating per-letter image popup anchored above the hovered/tapped letter */}
        <AnimatePresence>
          {activeLetter && activeIdx !== null && (
            <div
              key="sig-letter-popup-pos"
              className="page-end-signature__popup"
              style={{
                left: `clamp(54px, ${activeCenterPct.toFixed(2)}%, calc(100% - 54px))`,
              }}
              aria-hidden="true"
            >
              <motion.div
                className="page-end-signature__popup-frame"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.84, y: 10 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, scale: 1, y: 0 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.88, y: 6 }
                }
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <img
                  key={activeIdx}
                  src={activeLetter.image}
                  alt={activeLetter.alt}
                  className="page-end-signature__popup-img"
                  style={
                    activeLetter.objectPosition
                      ? { objectPosition: activeLetter.objectPosition }
                      : undefined
                  }
                  decoding="async"
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <svg
          className="page-end-signature__svg"
          viewBox="0 0 1024 341"
          role="img"
          aria-label="Signature: meerashyamnair"
        >
          <defs>
            <filter id={filterId} colorInterpolationFilters="sRGB">
              <feColorMatrix type="luminanceToAlpha" result="luma" />
              <feComponentTransfer in="luma" result="alphaBoost">
                <feFuncA type="linear" slope="2.2" intercept="-0.15" />
              </feComponentTransfer>
              <feFlood floodColor="#e2cba2" result="creamGold" />
              <feComposite
                in="creamGold"
                in2="alphaBoost"
                operator="in"
                result="goldSig"
              />
              <feDropShadow
                in="goldSig"
                dx="0"
                dy="2"
                stdDeviation="5"
                floodColor="#0a0908"
                floodOpacity="0.55"
              />
            </filter>

            <filter id={hoverFilterId} colorInterpolationFilters="sRGB">
              <feColorMatrix type="luminanceToAlpha" result="luma" />
              <feComponentTransfer in="luma" result="alphaBoost">
                <feFuncA type="linear" slope="2.2" intercept="-0.15" />
              </feComponentTransfer>
              <feFlood floodColor="#faf1dc" result="brightIvory" />
              <feComposite
                in="brightIvory"
                in2="alphaBoost"
                operator="in"
              />
            </filter>

            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="1024"
              height="341"
            >
              <rect x="0" y="0" width="1024" height="341" fill="black" />
              <path
                ref={mainPathRef}
                d={SIGNATURE_MAIN_PATH}
                fill="none"
                stroke="white"
                strokeWidth="38"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={dotPathRef}
                d={SIGNATURE_DOT_PATH}
                fill="none"
                stroke="white"
                strokeWidth="30"
                strokeLinecap="round"
              />
            </mask>

            {activeLetter && (
              <clipPath id={clipId}>
                <rect
                  x={activeLetter.x1}
                  y="0"
                  width={activeLetter.x2 - activeLetter.x1}
                  height="341"
                />
              </clipPath>
            )}
          </defs>

          <image
            href="/assets/signature.jpg"
            x="0"
            y="0"
            width="1024"
            height="341"
            preserveAspectRatio="xMidYMid meet"
            filter={`url(#${filterId})`}
            mask={`url(#${maskId})`}
          />

          {/* Subtle warm ivory highlight clipped cleanly to the active hovered letter */}
          {activeLetter && (
            <image
              href="/assets/signature.jpg"
              x="0"
              y="0"
              width="1024"
              height="341"
              preserveAspectRatio="xMidYMid meet"
              filter={`url(#${hoverFilterId})`}
              mask={`url(#${maskId})`}
              clipPath={`url(#${clipId})`}
            />
          )}
        </svg>

        {/* Per-letter interactive hit zones positioned directly over each glyph */}
        <div
          className="page-end-signature__hit-layer"
          role="group"
          aria-label="Hover or tap letters in signature to view curated moments"
        >
          {SIGNATURE_LETTERS.map((letter, idx) => {
            const leftPct = (letter.x1 / SIG_VIEWBOX_W) * 100;
            const widthPct = ((letter.x2 - letter.x1) / SIG_VIEWBOX_W) * 100;
            const isSelected = activeIdx === idx;

            return (
              <button
                key={`${letter.char}-${idx}`}
                type="button"
                className={`page-end-signature__letter-btn ${
                  isSelected ? 'is-active' : ''
                }`}
                style={{
                  left: `${leftPct}%`,
                  width: `${widthPct}%`,
                }}
                aria-label={`Letter ${letter.char}: ${letter.alt}`}
                aria-pressed={pinnedIdx === idx}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') {
                    setPinnedIdx(null);
                    setHoveredIdx(idx);
                  }
                }}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                onClick={() => {
                  setPinnedIdx((prev) => (prev === idx ? null : idx));
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default PageEndSignature;
