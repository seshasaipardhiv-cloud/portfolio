import React, { useEffect, useRef, useState } from 'react';
import {
  clamp,
  cx,
  resizeCanvasToContainer,
  useInView,
  useLatestRef,
  usePageVisible,
  usePrefersReducedMotion,
} from '../utils/motion-utils';

export interface LiquidWaveTankProps {
  /** Normalized water level between 0.1 and 0.9. Defaults to 0.56. */
  level?: number;
  /** Optional callback fired when the user drags horizontally to scrub level. */
  onLevelChange?: (nextLevel: number) => void;
  /** Allow horizontal pointer dragging to adjust fill level and slosh the tank. */
  interactiveScrub?: boolean;
  /** Surface gradient stops (top highlight to deep water base). */
  colors?: [string, string];
  /** Optional surface specular line color. */
  crestColor?: string;
  /** Wave simulation damping (0.90 to 0.995). Higher = longer slosh. */
  damping?: number;
  /** Wave propagation stiffness (0.01 to 0.08). */
  tension?: number;
  /** Label rendered accessibly for screen readers. */
  ariaLabel?: string;
  /** Pause continuous gentle drift (also exposes a Pause/Play control if showPauseControl). */
  showPauseControl?: boolean;
  /** Optional overlay content (cards, metrics, tide labels) rendered above the fluid. */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Height in pixels or CSS length; defaults to 260. */
  height?: number | string;
}

/**
 * LiquidWaveTank — Original 1D spring-coupled fluid surface simulation on Canvas 2D.
 * Zero external dependencies. Supports pointer impulse ripples, horizontal drag scrubbing,
 * ResizeObserver DPR scaling, offscreen/hidden-tab pause, WCAG Pause/Play control,
 * and reduced-motion static rendering.
 */
export function LiquidWaveTank({
  level = 0.56,
  onLevelChange,
  interactiveScrub = true,
  colors = ['rgba(56, 189, 248, 0.72)', 'rgba(15, 76, 129, 0.94)'],
  crestColor = 'rgba(224, 247, 255, 0.85)',
  damping = 0.965,
  tension = 0.032,
  ariaLabel = 'Interactive liquid surface',
  showPauseControl = true,
  children,
  className,
  style,
  height = 260,
}: LiquidWaveTankProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(containerRef);
  const pageVisible = usePageVisible();
  const [paused, setPaused] = useState(false);
  const [internalLevel, setInternalLevel] = useState(clamp(level, 0.1, 0.9));

  const activeLevel = onLevelChange ? clamp(level, 0.1, 0.9) : internalLevel;
  const levelRef = useLatestRef(activeLevel);
  const colorsRef = useLatestRef(colors);
  const crestRef = useLatestRef(crestColor);
  const physicsRef = useLatestRef({ damping, tension });
  const dragState = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const waveRef = useRef<{
    samples: number;
    heights: Float32Array;
    velocities: Float32Array;
    targetLevel: number;
    phase: number;
  }>({
    samples: 96,
    heights: new Float32Array(96),
    velocities: new Float32Array(96),
    targetLevel: activeLevel,
    phase: 0,
  });

  useEffect(() => {
    waveRef.current.targetLevel = activeLevel;
  }, [activeLevel]);

  const disturbAt = (normX: number, impulse: number) => {
    if (reducedMotion) return;
    const sim = waveRef.current;
    const idx = Math.round(clamp(normX, 0, 1) * (sim.samples - 1));
    const radius = 5;
    for (let i = -radius; i <= radius; i++) {
      const k = idx + i;
      if (k >= 0 && k < sim.samples) {
        const falloff = Math.cos((i / (radius + 1)) * (Math.PI / 2));
        sim.velocities[k] += impulse * falloff;
      }
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let size = resizeCanvasToContainer(canvas, container);
    const ro = new ResizeObserver(() => {
      size = resizeCanvasToContainer(canvas, container);
      drawFrame();
    });
    ro.observe(container);

    const drawFrame = () => {
      const { width, height: h, dpr } = size;
      const sim = waveRef.current;
      const n = sim.samples;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, h);

      const baseY = h * (1 - sim.targetLevel);
      const grad = ctx.createLinearGradient(0, Math.max(0, baseY - 28), 0, h);
      grad.addColorStop(0, colorsRef.current[0]);
      grad.addColorStop(1, colorsRef.current[1]);

      // Main fluid silhouette
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * width;
        const drift = reducedMotion
          ? Math.sin((i / n) * Math.PI * 3) * 3
          : Math.sin(sim.phase + i * 0.14) * 3.5 + Math.cos(sim.phase * 0.7 - i * 0.08) * 1.8;
        const y = baseY + sim.heights[i] + drift;
        if (i === 0) {
          ctx.lineTo(x, y);
        } else {
          const prevX = ((i - 1) / (n - 1)) * width;
          const prevDrift = reducedMotion
            ? Math.sin(((i - 1) / n) * Math.PI * 3) * 3
            : Math.sin(sim.phase + (i - 1) * 0.14) * 3.5 +
              Math.cos(sim.phase * 0.7 - (i - 1) * 0.08) * 1.8;
          const prevY = baseY + sim.heights[i - 1] + prevDrift;
          ctx.quadraticCurveTo(prevX, prevY, (prevX + x) * 0.5, (prevY + y) * 0.5);
        }
      }
      ctx.lineTo(width, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Secondary deeper caustic layer
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * width;
        const lag = reducedMotion
          ? Math.cos((i / n) * Math.PI * 2.5) * 4
          : Math.sin(sim.phase * 0.6 + i * 0.11 + 1.4) * 5;
        const y = baseY + 14 + sim.heights[i] * 0.55 + lag;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, h);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fill();

      // Specular surface crest
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * width;
        const drift = reducedMotion
          ? Math.sin((i / n) * Math.PI * 3) * 3
          : Math.sin(sim.phase + i * 0.14) * 3.5 + Math.cos(sim.phase * 0.7 - i * 0.08) * 1.8;
        const y = baseY + sim.heights[i] + drift;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = crestRef.current;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore();
    };

    const stepSimulation = () => {
      const sim = waveRef.current;
      const n = sim.samples;
      const { damping: damp, tension: tens } = physicsRef.current;
      sim.phase += 0.028;
      sim.targetLevel += (levelRef.current - sim.targetLevel) * 0.09;

      for (let i = 0; i < n; i++) {
        const force = -tens * sim.heights[i];
        sim.velocities[i] += force;
        sim.velocities[i] *= damp;
        sim.heights[i] = clamp(sim.heights[i] + sim.velocities[i], -42, 42);
      }

      // 2-pass neighbor spread for crisp traveling ripples
      const spread = 0.24;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < n; i++) {
          if (i > 0) {
            const deltaL = spread * (sim.heights[i] - sim.heights[i - 1]);
            sim.velocities[i - 1] += deltaL;
          }
          if (i < n - 1) {
            const deltaR = spread * (sim.heights[i] - sim.heights[i + 1]);
            sim.velocities[i + 1] += deltaR;
          }
        }
      }
    };

    drawFrame();
    if (reducedMotion || paused || !inView || !pageVisible) {
      return () => ro.disconnect();
    }

    let rafId = 0;
    const tick = () => {
      stepSimulation();
      drawFrame();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [reducedMotion, paused, inView, pageVisible, colorsRef, crestRef, levelRef, physicsRef]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const speed = Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
    if (speed > 0.5) {
      disturbAt(normX, clamp(speed * 0.28, 1.2, 8.5) * (e.movementY >= 0 ? 1 : -1));
    }
    if (interactiveScrub && dragState.current.active) {
      const next = clamp(1 - (e.clientY - rect.top) / rect.height, 0.14, 0.88);
      if (onLevelChange) onLevelChange(next);
      else setInternalLevel(next);
      dragState.current.lastX = normX;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = (e.clientX - rect.left) / rect.width;
    disturbAt(normX, 11);
    if (interactiveScrub) {
      dragState.current = { active: true, lastX: normX };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      className={cx('cml-wave-tank', className)}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--cml-radius-lg, 24px)',
        height,
        background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(8, 15, 28, 0.98))',
        border: '1px solid var(--cml-border, rgba(255,255,255,0.12))',
        touchAction: interactiveScrub ? 'none' : 'pan-y',
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 2, height: '100%' }}>{children}</div>
      {showPauseControl && !reducedMotion && (
        <button
          type="button"
          className="cml-focusable"
          onClick={(e) => {
            e.stopPropagation();
            setPaused((p) => !p);
          }}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 3,
            padding: '5px 10px',
            fontSize: 12,
            fontWeight: 500,
            color: 'rgba(241, 245, 249, 0.92)',
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: 999,
            cursor: 'pointer',
          }}
        >
          {paused ? 'Play wave' : 'Pause wave'}
        </button>
      )}
    </div>
  );
}
