import React, { useEffect, useRef } from 'react';
import {
  cx,
  resizeCanvasToContainer,
  useInView,
  usePageVisible,
  usePrefersReducedMotion,
} from '../utils/motion-utils';

export interface NoiseBlobsCanvasProps {
  /** Color stops blended across drifting organic blobs. */
  colors?: string[];
  /** Base canvas background. */
  background?: string;
  /** Number of organic blobs (3 to 7 recommended). */
  blobCount?: number;
  /** Animation speed multiplier. Defaults to 1. */
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * NoiseBlobsCanvas — Original lightweight marbled organic blob field on Canvas 2D.
 * Uses smooth harmonic radial gradients and soft screen compositing — zero WebGL context
 * cost, so it composes freely alongside WebGL scenes like globes or refraction shaders.
 */
export function NoiseBlobsCanvas({
  colors = ['#38bdf8', '#a855f7', '#2dd4bf', '#f472b6', '#6366f1'],
  background = '#090b10',
  blobCount = 5,
  speed = 1,
  className,
  style,
  children,
}: NoiseBlobsCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(containerRef);
  const pageVisible = usePageVisible();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let size = resizeCanvasToContainer(canvas, container, 1.5);
    const count = Math.max(2, Math.min(8, blobCount));

    const draw = (t: number) => {
      const { width, height, dpr } = size;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';
      const minDim = Math.min(width, height);
      for (let i = 0; i < count; i++) {
        const phi = i * 2.39996;
        const fx = 0.5 + 0.34 * Math.sin(t * (0.28 + i * 0.05) + phi);
        const fy = 0.5 + 0.32 * Math.cos(t * (0.24 + i * 0.04) + phi * 1.3);
        const r = minDim * (0.36 + 0.08 * Math.sin(t * 0.5 + i));
        const x = fx * width;
        const y = fy * height;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        const color = colors[i % colors.length];
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = 0.48;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const ro = new ResizeObserver(() => {
      size = resizeCanvasToContainer(canvas, container, 1.5);
      draw(1.2);
    });
    ro.observe(container);
    draw(1.2);

    if (reducedMotion || !inView || !pageVisible) {
      return () => ro.disconnect();
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = ((now - start) / 1000) * speed;
      draw(elapsed + 1.2);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [colors, background, blobCount, speed, reducedMotion, inView, pageVisible]);

  return (
    <div
      ref={containerRef}
      className={cx('cml-noise-blobs', className)}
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
          filter: 'blur(38px) saturate(1.2)',
          transform: 'scale(1.12)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
