import React, {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons';
import './CardSwap.css';

gsap.registerPlugin(Draggable);

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  customClass?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ customClass = '', className = '', ...rest }, ref) => (
    <div
      ref={ref}
      {...rest}
      className={`card-swap__card ${customClass} ${className}`.trim()}
    />
  )
);
Card.displayName = 'Card';

export interface CardSwapProps {
  width?: number | string;
  height?: number | string;
  cardDistance?: number;
  verticalDistance?: number;
  delay?: number;
  pauseOnHover?: boolean;
  onCardClick?: (idx: number) => void;
  onActiveChange?: (idx: number) => void;
  skewAmount?: number;
  easing?: 'elastic' | 'smooth';
  enableDrag?: boolean;
  enableKeyboard?: boolean;
  enableParallax?: boolean;
  showControls?: boolean;
  children: React.ReactNode;
}

interface SlotPose {
  x: number;
  y: number;
  z: number;
  scale: number;
  skewY: number;
  opacity: number;
  zIndex: number;
}

function makeSlot(
  slotIndex: number,
  cardDistance: number,
  verticalDistance: number,
  total: number,
  skewAmount: number,
  reducedMotion: boolean
): SlotPose {
  // Center front card near middle-bottom and fan background cards gently up-right
  const x = (slotIndex - (total - 1) * 0.18) * cardDistance;
  const y = (total - 1) * 0.28 * verticalDistance - slotIndex * verticalDistance;
  const z = reducedMotion ? 0 : -slotIndex * cardDistance * 1.35;
  const scale = 1 - slotIndex * 0.045;
  const skewY = reducedMotion ? 0 : skewAmount;
  const opacity = slotIndex === 0 ? 1 : Math.max(0.52, 1 - slotIndex * 0.14);
  const zIndex = total - slotIndex;

  return { x, y, z, scale, skewY, opacity, zIndex };
}

export const CardSwap: React.FC<CardSwapProps> = ({
  width = 340,
  height = 430,
  cardDistance = 28,
  verticalDistance = 26,
  delay = 4000,
  pauseOnHover = true,
  onCardClick,
  onActiveChange,
  skewAmount = 3,
  easing = 'elastic',
  enableDrag = true,
  enableKeyboard = true,
  enableParallax = true,
  showControls = true,
  children,
}) => {
  const childArr = useMemo(
    () => Children.toArray(children).filter(isValidElement),
    [children]
  );
  const total = childArr.length;

  const [order, setOrder] = useState<number[]>(() =>
    Array.from({ length: total }, (_, i) => i)
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const cardElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const orderRef = useRef<number[]>(order);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef<boolean>(false);
  const draggingRef = useRef<boolean>(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    setOrder(Array.from({ length: total }, (_, i) => i));
  }, [total]);

  useEffect(() => {
    orderRef.current = order;
    onActiveChange?.(order[0] ?? 0);
  }, [order, onActiveChange]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const animConfig = useMemo(
    () =>
      prefersReducedMotion
        ? {
            ease: 'power2.out',
            durDrop: 0.16,
            durMove: 0.2,
            durReturn: 0.2,
            promoteOverlap: 0.6,
            returnDelay: 0.02,
          }
        : easing === 'elastic'
          ? {
              ease: 'elastic.out(0.55, 0.85)',
              durDrop: 0.55,
              durMove: 0.72,
              durReturn: 0.65,
              promoteOverlap: 0.45,
              returnDelay: 0.06,
            }
          : {
              ease: 'power3.inOut',
              durDrop: 0.42,
              durMove: 0.55,
              durReturn: 0.5,
              promoteOverlap: 0.45,
              returnDelay: 0.05,
            },
    [easing, prefersReducedMotion]
  );

  const applyInstantPoses = useCallback(
    (nextOrder: number[]) => {
      nextOrder.forEach((cardIdx, slotIdx) => {
        const el = cardElsRef.current[cardIdx];
        if (!el) return;
        const pose = makeSlot(
          slotIdx,
          cardDistance,
          verticalDistance,
          total,
          skewAmount,
          prefersReducedMotion
        );
        gsap.set(el, {
          x: pose.x,
          y: pose.y,
          z: pose.z,
          scale: pose.scale,
          skewY: pose.skewY,
          opacity: pose.opacity,
          zIndex: pose.zIndex,
          xPercent: -50,
          yPercent: -50,
          force3D: true,
        });
      });
    },
    [cardDistance, verticalDistance, total, skewAmount, prefersReducedMotion]
  );

  // Initial placement and resize updates
  useEffect(() => {
    applyInstantPoses(orderRef.current);
  }, [applyInstantPoses]);

  const animateOrderTransition = useCallback(
    (nextOrder: number[], dropCardIdx?: number, direction: 1 | -1 = 1) => {
      if (total <= 1) return;
      tlRef.current?.kill();

      const tl = gsap.timeline({
        onComplete: () => {
          tlRef.current = null;
        },
      });
      tlRef.current = tl;

      const dropDistance = prefersReducedMotion ? 16 : 210;

      if (dropCardIdx !== undefined) {
        const dropEl = cardElsRef.current[dropCardIdx];
        if (dropEl) {
          tl.to(dropEl, {
            y: direction > 0 ? `+=${dropDistance}` : `-=${dropDistance * 0.55}`,
            opacity: 0.12,
            duration: animConfig.durDrop,
            ease: 'power2.in',
          });
        }
      }

      const promoteLabel = `promote+=${animConfig.promoteOverlap}`;
      tl.addLabel(promoteLabel, dropCardIdx !== undefined ? `-=${animConfig.durDrop * 0.35}` : 0);

      nextOrder.forEach((cardIdx, slotIdx) => {
        const el = cardElsRef.current[cardIdx];
        if (!el) return;
        const pose = makeSlot(
          slotIdx,
          cardDistance,
          verticalDistance,
          total,
          skewAmount,
          prefersReducedMotion
        );

        if (cardIdx === dropCardIdx) {
          tl.set(el, { zIndex: pose.zIndex }, `${promoteLabel}+=${animConfig.returnDelay}`);
          tl.to(
            el,
            {
              x: pose.x,
              y: pose.y,
              z: pose.z,
              scale: pose.scale,
              skewY: pose.skewY,
              opacity: pose.opacity,
              duration: animConfig.durReturn,
              ease: animConfig.ease,
              force3D: true,
            },
            `${promoteLabel}+=${animConfig.returnDelay}`
          );
        } else {
          tl.set(el, { zIndex: pose.zIndex }, promoteLabel);
          tl.to(
            el,
            {
              x: pose.x,
              y: pose.y,
              z: pose.z,
              scale: pose.scale,
              skewY: pose.skewY,
              opacity: pose.opacity,
              duration: animConfig.durMove,
              ease: animConfig.ease,
              force3D: true,
            },
            `${promoteLabel}+=${slotIdx * 0.045}`
          );
        }
      });

      orderRef.current = nextOrder;
      setOrder(nextOrder);
    },
    [total, cardDistance, verticalDistance, skewAmount, prefersReducedMotion, animConfig]
  );

  const swapNext = useCallback(() => {
    if (total <= 1 || tlRef.current?.isActive()) return;
    const [front, ...rest] = orderRef.current;
    if (front === undefined) return;
    animateOrderTransition([...rest, front], front, 1);
  }, [total, animateOrderTransition]);

  const swapPrev = useCallback(() => {
    if (total <= 1 || tlRef.current?.isActive()) return;
    const current = orderRef.current;
    const last = current[current.length - 1];
    if (last === undefined) return;
    const rest = current.slice(0, -1);
    animateOrderTransition([last, ...rest], undefined, -1);
  }, [total, animateOrderTransition]);

  const bringToFront = useCallback(
    (targetCardIdx: number) => {
      if (total <= 1) return;
      const current = orderRef.current;
      const pos = current.indexOf(targetCardIdx);
      if (pos <= 0) {
        onCardClick?.(targetCardIdx);
        return;
      }
      const nextOrder = [...current.slice(pos), ...current.slice(0, pos)];
      animateOrderTransition(nextOrder, current[0], 1);
    },
    [total, animateOrderTransition, onCardClick]
  );

  // Autoplay loop (~4 seconds by default, respects prefers-reduced-motion and pauseOnHover)
  useEffect(() => {
    if (prefersReducedMotion || total <= 1 || delay <= 0) return;

    const tick = () => {
      if (!pausedRef.current && !draggingRef.current) {
        swapNext();
      }
    };

    intervalRef.current = window.setInterval(tick, delay);
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, [delay, prefersReducedMotion, total, swapNext]);

  // Drag / swipe support on the current front card via GSAP Draggable
  useEffect(() => {
    if (!enableDrag || total <= 1) return;
    const frontCardIdx = order[0];
    const frontEl = cardElsRef.current[frontCardIdx];
    if (!frontEl) return;

    const frontPose = makeSlot(
      0,
      cardDistance,
      verticalDistance,
      total,
      skewAmount,
      prefersReducedMotion
    );

    const [draggable] = Draggable.create(frontEl, {
      type: 'x,y',
      allowContextMenu: true,
      minimumMovement: 6,
      onPress: () => {
        draggingRef.current = true;
        tlRef.current?.kill();
      },
      onDrag: function () {
        if (!prefersReducedMotion) {
          const dx = this.x - frontPose.x;
          gsap.set(frontEl, {
            rotation: Math.max(-7, Math.min(7, dx * 0.04)),
          });
        }
      },
      onDragEnd: function () {
        draggingRef.current = false;
        const dx = this.x - frontPose.x;
        const dy = this.y - frontPose.y;
        gsap.set(frontEl, { rotation: 0 });

        if (Math.hypot(dx, dy) > 58) {
          if (dx > 58) {
            swapPrev();
          } else {
            swapNext();
          }
        } else {
          gsap.to(frontEl, {
            x: frontPose.x,
            y: frontPose.y,
            duration: 0.42,
            ease: 'back.out(1.6)',
          });
        }
      },
    });

    return () => {
      draggable?.kill();
    };
  }, [
    enableDrag,
    order,
    total,
    cardDistance,
    verticalDistance,
    skewAmount,
    prefersReducedMotion,
    swapNext,
    swapPrev,
  ]);

  // Subtle hover parallax across the 3D stack
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enableParallax || prefersReducedMotion || e.pointerType === 'touch') {
        return;
      }
      const stage = stageRef.current;
      const target = parallaxRef.current;
      if (!stage || !target) return;

      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      gsap.to(target, {
        rotateY: nx * 7,
        rotateX: -ny * 5,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    [enableParallax, prefersReducedMotion]
  );

  const handleMouseEnter = useCallback(() => {
    if (pauseOnHover) {
      pausedRef.current = true;
    }
  }, [pauseOnHover]);

  const handleMouseLeave = useCallback(() => {
    pausedRef.current = false;
    if (parallaxRef.current) {
      gsap.to(parallaxRef.current, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.55,
        ease: 'power3.out',
      });
    }
  }, []);

  // Keyboard support (Left/Right globally when not typing in an input, and Up/Down when focused)
  useEffect(() => {
    if (!enableKeyboard || total <= 1) return;

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        swapNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        swapPrev();
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  }, [enableKeyboard, total, swapNext, swapPrev]);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!enableKeyboard || total <= 1) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      swapNext();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      swapPrev();
    }
  };

  const activeIdx = order[0] ?? 0;

  return (
    <div className="card-swap-shell">
      <div
        ref={stageRef}
        className="card-swap-container"
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Favorite Albums card stack"
        onKeyDown={handleStageKeyDown}
        onPointerMove={handlePointerMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={() => {
          if (pauseOnHover) pausedRef.current = true;
        }}
        onBlur={() => {
          pausedRef.current = false;
        }}
        style={{
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
        }}
      >
        <div ref={parallaxRef} className="card-swap-parallax">
          {childArr.map((child, i) =>
            cloneElement(child as React.ReactElement<Record<string, unknown>>, {
              key: child.key ?? i,
              ref: (el: HTMLDivElement | null) => {
                cardElsRef.current[i] = el;
              },
              style: {
                ...(typeof child.props === 'object' && child.props && 'style' in child.props
                  ? (child.props.style as React.CSSProperties)
                  : undefined),
                width: '100%',
                height: '100%',
              },
              onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                if (typeof child.props === 'object' && child.props && 'onClick' in child.props) {
                  const fn = child.props.onClick as
                    | ((ev: React.MouseEvent<HTMLDivElement>) => void)
                    | undefined;
                  fn?.(e);
                }
                bringToFront(i);
              },
            })
          )}
        </div>
      </div>

      {showControls && total > 1 && (
        <div className="card-swap-controls" aria-label="Album stack controls">
          <button
            type="button"
            className="card-swap-ctrl-btn"
            onClick={swapPrev}
            aria-label="Previous album"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={1.7} />
          </button>

          <div className="card-swap-dots" role="tablist" aria-label="Select album">
            {childArr.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                aria-label={`Show album ${idx + 1} of ${total}`}
                className={`card-swap-dot ${activeIdx === idx ? 'is-active' : ''}`}
                onClick={() => bringToFront(idx)}
              />
            ))}
          </div>

          <button
            type="button"
            className="card-swap-ctrl-btn"
            onClick={swapNext}
            aria-label="Next album"
          >
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.7} />
          </button>
        </div>
      )}
    </div>
  );
};

export default CardSwap;
