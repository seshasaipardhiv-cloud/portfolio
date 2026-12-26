import React, { useEffect, useRef } from 'react';
import {
  clamp,
  cx,
  resizeCanvasToContainer,
  seededRandom,
  useInView,
  useIsCoarsePointer,
  usePageVisible,
  usePrefersReducedMotion,
} from '../utils/motion-utils';

export interface MosaicGridTrailProps {
  /** Pixel pitch between square tiles. Defaults to 34. */
  cellSize?: number;
  /** Radius in pixels around pointer that activates color bloom & scale. */
  radius?: number;
  /** Exponential energy decay per frame (0.86 to 0.97). */
  decay?: number;
  /** Color palette used for procedural tile swatches (no external assets required). */
  palette?: string[];
  /** Base monochrome tile tint when dormant. */
  dormantColor?: string;
  /** Optional subtle grid background behind tiles. */
  background?: string;
  /** Seed for deterministic swatch distribution. */
  seed?: number;
  /** Set pointerEvents: 'none' when used strictly as a non-blocking backdrop. */
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * MosaicGridTrail — Original Canvas 2D proximity-reactive tile mosaic trail.
 * Dormant muted tiles swell smoothly and bloom into project palette swatches
 * along the pointer trajectory, decaying organically behind the cursor.
 * Zero dependencies, pauses offscreen, and renders a calm static field under reduced motion.
 */
export function MosaicGridTrail({
  cellSize = 34,
  radius = 128,
  decay = 0.935,
  palette = ['#38bdf8', '#2dd4bf', '#a78bfa', '#f472b6', '#fbbf24', '#60a5fa'],
  dormantColor = '#2a303c',
  background = '#0c0e12',
  seed = 42,
  interactive = true,
  className,
  style,
  children,
}: MosaicGridTrailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const coarsePointer = useIsCoarsePointer();
  const inView = useInView(containerRef);
  const pageVisible = usePageVisible();
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let size = resizeCanvasToContainer(canvas, container);
    let cols = 0;
    let rows = 0;
    let energy = new Float32Array(0);
    let colorIdx = new Uint8Array(0);

    const rebuildGrid = () => {
      size = resizeCanvasToContainer(canvas, container);
      const step = coarsePointer ? Math.max(cellSize, 42) : cellSize;
      cols = Math.max(1, Math.ceil(size.width / step));
      rows = Math.max(1, Math.ceil(size.height / step));
      const total = cols * rows;
      energy = new Float32Array(total);
      colorIdx = new Uint8Array(total);
      const rand = seededRandom(seed);
      for (let i = 0; i < total; i++) {
        colorIdx[i] = Math.floor(rand() * palette.length);
      }
    };

    const draw = () => {
      const { width, height, dpr } = size;
      const step = coarsePointer ? Math.max(cellSize, 42) : cellSize;
      const gap = 3;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const e = energy[i];
          const base = step - gap;
          const scale = 0.72 + e * 0.34;
          const tileSize = base * scale;
          const cxPos = c * step + step * 0.5;
          const cyPos = r * step + step * 0.5;
          const x = cxPos - tileSize * 0.5;
          const y = cyPos - tileSize * 0.5;

          // Base dormant square
          ctx.fillStyle = dormantColor;
          ctx.globalAlpha = 0.42 + e * 0.25;
          ctx.beginPath();
          ctx.roundRect(x, y, tileSize, tileSize, 4 + e * 3);
          ctx.fill();

          // Color bloom overlay
          if (e > 0.025) {
            ctx.fillStyle = palette[colorIdx[i] % palette.length];
            ctx.globalAlpha = clamp(e * 0.92, 0, 1);
            ctx.beginPath();
            ctx.roundRect(x, y, tileSize, tileSize, 4 + e * 3);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    };

    rebuildGrid();
    draw();

    const ro = new ResizeObserver(() => {
      rebuildGrid();
      draw();
    });
    ro.observe(container);

    if (reducedMotion || !inView || !pageVisible) {
      return () => ro.disconnect();
    }

    const onWindowPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        pointerRef.current.x = e.clientX - rect.left;
        pointerRef.current.y = e.clientY - rect.top;
        pointerRef.current.active = true;
      } else {
        pointerRef.current.active = false;
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });

    let rafId = 0;
    const stepFrame = () => {
      const step = coarsePointer ? Math.max(cellSize, 42) : cellSize;
      const rSq = radius * radius;
      let anyActive = false;

      if (pointerRef.current.active) {
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        const minC = Math.max(0, Math.floor((px - radius) / step));
        const maxC = Math.min(cols - 1, Math.ceil((px + radius) / step));
        const minR = Math.max(0, Math.floor((py - radius) / step));
        const maxR = Math.min(rows - 1, Math.ceil((py + radius) / step));
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const dx = c * step + step * 0.5 - px;
            const dy = r * step + step * 0.5 - py;
            const dSq = dx * dx + dy * dy;
            if (dSq < rSq) {
              const boost = Math.pow(1 - Math.sqrt(dSq) / radius, 1.4);
              const idx = r * cols + c;
              energy[idx] = Math.max(energy[idx], boost);
            }
          }
        }
      }

      for (let i = 0; i < energy.length; i++) {
        if (energy[i] > 0.005) {
          energy[i] *= decay;
          anyActive = true;
        } else {
          energy[i] = 0;
        }
      }

      if (anyActive || pointerRef.current.active) {
        draw();
      }
      rafId = requestAnimationFrame(stepFrame);
    };

    rafId = requestAnimationFrame(stepFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onWindowPointerMove);
      ro.disconnect();
    };
  }, [
    cellSize,
    radius,
    decay,
    palette,
    dormantColor,
    background,
    seed,
    interactive,
    reducedMotion,
    coarsePointer,
    inView,
    pageVisible,
  ]);

  return (
    <div
      ref={containerRef}
      className={cx('cml-mosaic-trail', className)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background,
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
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
