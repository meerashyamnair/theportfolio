import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react';
import './FlipCard.css';

export interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  axis?: 'x' | 'y';
  flipOnClick?: boolean;
  draggable?: boolean;
  tilt?: boolean;
  tiltMax?: number;
  glare?: boolean;
  glareOpacity?: number;
  hoverScale?: number;
  perspective?: number;
  stiffness?: number;
  damping?: number;
  shadow?: boolean;
  width?: string | number;
  height?: string | number;
  defaultFlipped?: boolean;
  flipped?: boolean;
  onFlipChange?: (flipped: boolean) => void;
  className?: string;
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest('a, button, input, textarea, select, [data-no-flip="true"]')
  );
}

export const FlipCard: React.FC<FlipCardProps> = ({
  front,
  back,
  axis = 'y',
  flipOnClick = true,
  draggable = true,
  tilt = true,
  tiltMax = 12,
  glare = true,
  glareOpacity = 0.65,
  hoverScale = 1.03,
  perspective = 1100,
  stiffness = 170,
  damping = 20,
  shadow = true,
  width,
  height,
  defaultFlipped = false,
  flipped: controlledFlipped,
  onFlipChange,
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [internalFlipped, setInternalFlipped] = useState(defaultFlipped);
  const isControlled = controlledFlipped !== undefined;
  const isFlipped = isControlled ? controlledFlipped : internalFlipped;

  const setFlippedState = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalFlipped(next);
      }
      onFlipChange?.(next);
    },
    [isControlled, onFlipChange]
  );

  // Spring-driven flip angle (0 -> 180)
  const flipTarget = useMotionValue(isFlipped ? 180 : 0);
  const flipSpring = useSpring(flipTarget, { stiffness, damping, mass: 0.85 });

  // Spring-driven cursor tilt & hover lift
  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const scaleRaw = useMotionValue(1);
  const tiltX = useSpring(tiltXRaw, { stiffness: 220, damping: 24 });
  const tiltY = useSpring(tiltYRaw, { stiffness: 220, damping: 24 });
  const scale = useSpring(scaleRaw, { stiffness: 260, damping: 24 });

  // Smooth spring-animated radial glare following cursor accurately
  const glareXRaw = useMotionValue(50);
  const glareYRaw = useMotionValue(50);
  const glareAlphaRaw = useMotionValue(0);
  const glareX = useSpring(glareXRaw, { stiffness: 240, damping: 26 });
  const glareY = useSpring(glareYRaw, { stiffness: 240, damping: 26 });
  const glareAlpha = useSpring(glareAlphaRaw, { stiffness: 180, damping: 24 });

  const glareBg = useMotionTemplate`radial-gradient(circle 280px at ${glareX}% ${glareY}%, rgba(255, 250, 240, 0.96) 0%, rgba(235, 214, 178, 0.52) 34%, rgba(255, 255, 255, 0) 74%)`;
  const sheenBg = useMotionTemplate`radial-gradient(circle 360px at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.78) 0%, rgba(196, 164, 119, 0.28) 42%, rgba(0, 0, 0, 0) 78%)`;

  useEffect(() => {
    flipTarget.set(isFlipped ? 180 : 0);
  }, [isFlipped, flipTarget]);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    startDeg: number;
    hasDragged: boolean;
    lastDeg: number;
    blocked: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startDeg: 0,
    hasDragged: false,
    lastDeg: 0,
    blocked: false,
  });

  const updateTiltFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nx = (px - 0.5) * 2; // -1..1
      const ny = (py - 0.5) * 2; // -1..1

      if (tilt) {
        tiltXRaw.set(-ny * tiltMax);
        tiltYRaw.set(nx * tiltMax);
      }

      if (glare) {
        glareXRaw.set(px * 100);
        glareYRaw.set(py * 100);
        glareAlphaRaw.set(glareOpacity);
      }
    },
    [tilt, tiltMax, glare, glareOpacity, tiltXRaw, tiltYRaw, glareXRaw, glareYRaw, glareAlphaRaw]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') {
        scaleRaw.set(hoverScale);
        updateTiltFromPointer(e.clientX, e.clientY);
      }
    },
    [hoverScale, scaleRaw, updateTiltFromPointer]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const blocked = isInteractiveElement(e.target);
      const baseDeg = isFlipped ? 180 : 0;
      dragRef.current = {
        active: !blocked,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startDeg: baseDeg,
        hasDragged: false,
        lastDeg: baseDeg,
        blocked,
      };
      if (e.pointerType === 'touch') {
        scaleRaw.set(hoverScale);
        updateTiltFromPointer(e.clientX, e.clientY);
      }
    },
    [isFlipped, hoverScale, scaleRaw, updateTiltFromPointer]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      updateTiltFromPointer(e.clientX, e.clientY);

      const d = dragRef.current;
      if (!d.active || !draggable) return;

      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const dist = Math.hypot(dx, dy);

      if (!d.hasDragged && dist > 6) {
        d.hasDragged = true;
        try {
          rootRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture unavailable
        }
      }

      if (d.hasDragged) {
        const el = rootRef.current;
        const size = axis === 'y' ? el?.clientWidth || 360 : el?.clientHeight || 480;
        const delta = axis === 'y' ? (dx / size) * 180 : -(dy / size) * 180;
        const nextDeg = d.startDeg + delta;
        d.lastDeg = nextDeg;
        flipTarget.set(nextDeg);
      }
    },
    [draggable, axis, flipTarget, updateTiltFromPointer]
  );

  const finishPointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
      const d = dragRef.current;
      if (d.pointerId !== null) {
        try {
          if (rootRef.current?.hasPointerCapture(d.pointerId)) {
            rootRef.current.releasePointerCapture(d.pointerId);
          }
        } catch {
          // Ignore
        }
      }

      if (e.pointerType === 'touch') {
        tiltXRaw.set(0);
        tiltYRaw.set(0);
        scaleRaw.set(1);
        glareAlphaRaw.set(0);
      }

      if (!d.active) {
        d.pointerId = null;
        return;
      }

      if (d.hasDragged) {
        const movedDeg = d.lastDeg - d.startDeg;
        const crossed = Math.abs(movedDeg) > 42;
        const nextFlipped = crossed ? !isFlipped : isFlipped;
        setFlippedState(nextFlipped);
        flipTarget.set(nextFlipped ? 180 : 0);
      } else if (!cancelled && flipOnClick && !d.blocked) {
        setFlippedState(!isFlipped);
      }

      d.active = false;
      d.hasDragged = false;
      d.pointerId = null;
    },
    [
      isFlipped,
      flipOnClick,
      setFlippedState,
      flipTarget,
      tiltXRaw,
      tiltYRaw,
      scaleRaw,
      glareAlphaRaw,
    ]
  );

  const handlePointerLeave = useCallback(() => {
    if (dragRef.current.hasDragged) return;
    tiltXRaw.set(0);
    tiltYRaw.set(0);
    scaleRaw.set(1);
    glareAlphaRaw.set(0);
  }, [tiltXRaw, tiltYRaw, scaleRaw, glareAlphaRaw]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (isInteractiveElement(e.target)) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setFlippedState(!isFlipped);
      }
    },
    [isFlipped, setFlippedState]
  );

  const customSizeStyle: React.CSSProperties = {
    perspective,
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
  };

  return (
    <div
      ref={rootRef}
      className={`fc-root ${className}`.trim()}
      style={customSizeStyle}
      tabIndex={0}
      role="button"
      aria-pressed={isFlipped}
      aria-label={isFlipped ? 'Contact card back face, press Enter to flip to photo' : 'Profile card front face, press Enter to flip to contact details'}
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
    >
      <motion.div
        className="fc-stage"
        style={{
          scale,
          rotateX: tiltX,
          rotateY: tiltY,
        }}
      >
        <motion.div
          className="fc-rotator"
          style={axis === 'y' ? { rotateY: flipSpring } : { rotateX: flipSpring }}
        >
          {/* FRONT FACE */}
          <div
            className={`fc-face ${shadow ? 'fc-face--shadow' : ''}`}
            style={{ pointerEvents: isFlipped ? 'none' : 'auto' }}
            aria-hidden={isFlipped}
          >
            {front}
            {glare && (
              <>
                <motion.div
                  className="fc-glare"
                  style={{ background: glareBg, opacity: glareAlpha }}
                />
                <motion.div
                  className="fc-glare--sheen"
                  style={{ background: sheenBg, opacity: glareAlpha }}
                />
              </>
            )}
          </div>

          {/* BACK FACE */}
          <div
            className={`fc-face ${
              axis === 'y' ? 'fc-face--back-y' : 'fc-face--back-x'
            } ${shadow ? 'fc-face--shadow' : ''}`}
            style={{ pointerEvents: isFlipped ? 'auto' : 'none' }}
            aria-hidden={!isFlipped}
          >
            {back}
            {glare && (
              <>
                <motion.div
                  className="fc-glare"
                  style={{ background: glareBg, opacity: glareAlpha }}
                />
                <motion.div
                  className="fc-glare--sheen"
                  style={{ background: sheenBg, opacity: glareAlpha }}
                />
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default FlipCard;
