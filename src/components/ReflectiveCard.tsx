import React, { useCallback, useEffect, useId, useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import './ReflectiveCard.css';

export interface ReflectiveCardProps {
  children?: React.ReactNode;
  blurStrength?: number;
  overlayColor?: string;
  metalness?: number;
  roughness?: number;
  glareOpacity?: number;
  tiltStrength?: number;
  hoverScale?: number;
  radius?: number;
  enableTilt?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const ReflectiveCard: React.FC<ReflectiveCardProps> = ({
  children,
  blurStrength = 10,
  overlayColor = 'rgba(18, 16, 14, 0.72)',
  metalness = 0.85,
  roughness = 0.35,
  glareOpacity = 0.28,
  tiltStrength = 10,
  hoverScale = 1.025,
  radius = 16,
  enableTilt = true,
  className = '',
  style,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const grainId = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const canTilt = enableTilt && !prefersReducedMotion;

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const scaleRaw = useMotionValue(1);
  const glareXRaw = useMotionValue(50);
  const glareYRaw = useMotionValue(35);
  const glareAlphaRaw = useMotionValue(0);
  const sheenPosRaw = useMotionValue(50);

  const springConfig = { stiffness: 210, damping: 24, mass: 0.75 };
  const rotateX = useSpring(rotateXRaw, springConfig);
  const rotateY = useSpring(rotateYRaw, springConfig);
  const scale = useSpring(scaleRaw, { stiffness: 250, damping: 26 });
  const glareX = useSpring(glareXRaw, { stiffness: 240, damping: 28 });
  const glareY = useSpring(glareYRaw, { stiffness: 240, damping: 28 });
  const glareAlpha = useSpring(glareAlphaRaw, { stiffness: 220, damping: 28 });
  const sheenPos = useSpring(sheenPosRaw, { stiffness: 180, damping: 26 });

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 249, 238, ${glareAlpha}) 0%, rgba(196, 164, 119, calc(${glareAlpha} * 0.35)) 32%, transparent 66%)`;
  const sheenBackground = useMotionTemplate`linear-gradient(118deg, transparent calc(${sheenPos}% - 28%), rgba(255, 250, 240, ${metalness * 0.14}) ${sheenPos}%, transparent calc(${sheenPos}% + 28%))`;

  useEffect(() => {
    if (!canTilt) {
      rotateXRaw.set(0);
      rotateYRaw.set(0);
      scaleRaw.set(1);
      glareAlphaRaw.set(0);
    }
  }, [canTilt, rotateXRaw, rotateYRaw, scaleRaw, glareAlphaRaw]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!canTilt || e.pointerType === 'touch' || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

      rotateXRaw.set((0.5 - py) * 2 * tiltStrength);
      rotateYRaw.set((px - 0.5) * 2 * tiltStrength);
      scaleRaw.set(hoverScale);
      glareXRaw.set(px * 100);
      glareYRaw.set(py * 100);
      glareAlphaRaw.set(glareOpacity);
      sheenPosRaw.set(15 + px * 70);
    },
    [
      canTilt,
      tiltStrength,
      hoverScale,
      glareOpacity,
      rotateXRaw,
      rotateYRaw,
      scaleRaw,
      glareXRaw,
      glareYRaw,
      glareAlphaRaw,
      sheenPosRaw,
    ]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!canTilt || e.pointerType === 'touch') return;
      scaleRaw.set(hoverScale);
      glareAlphaRaw.set(glareOpacity * 0.65);
    },
    [canTilt, hoverScale, glareOpacity, scaleRaw, glareAlphaRaw]
  );

  const handlePointerLeave = useCallback(() => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    scaleRaw.set(1);
    glareAlphaRaw.set(0);
    sheenPosRaw.set(50);
  }, [rotateXRaw, rotateYRaw, scaleRaw, glareAlphaRaw, sheenPosRaw]);

  return (
    <div
      className={`reflective-card-stage ${className}`}
      style={{
        perspective: '1050px',
        ...style,
      }}
    >
      <motion.div
        ref={cardRef}
        className="reflective-card-container"
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        style={{
          borderRadius: `${radius}px`,
          background: overlayColor,
          backdropFilter: `blur(${blurStrength}px)`,
          WebkitBackdropFilter: `blur(${blurStrength}px)`,
          rotateX: canTilt ? rotateX : 0,
          rotateY: canTilt ? rotateY : 0,
          scale: canTilt ? scale : 1,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Brushed metallic noise texture (subtle, non-obscuring) */}
        <svg className="reflective-noise" aria-hidden="true">
          <filter id={grainId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>
          <rect
            width="100%"
            height="100%"
            filter={`url(#${grainId})`}
            style={{ opacity: Math.min(0.09, roughness * 0.14) }}
          />
        </svg>

        {/* Metallic specular band & cursor light sweep */}
        <motion.div
          className="reflective-sheen"
          aria-hidden="true"
          style={{ background: sheenBackground }}
        />

        {/* Cursor-tracking optical glare */}
        <motion.div
          className="reflective-glare"
          aria-hidden="true"
          style={{ background: glareBackground }}
        />

        {/* Specular metallic edge highlight */}
        <div
          className="reflective-border"
          aria-hidden="true"
          style={{ borderRadius: `${radius}px` }}
        />

        {/* User content via children */}
        <div className="reflective-content">{children}</div>
      </motion.div>
    </div>
  );
};

export default ReflectiveCard;
