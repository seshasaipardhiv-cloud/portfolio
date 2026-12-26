import React, { useEffect, useRef, useState } from 'react';
import { clamp, cx, usePrefersReducedMotion } from '../utils/motion-utils';

export interface ScrollVelocityMarqueeProps {
  text: string;
  baseSpeedPxPerSec?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ScrollVelocityMarquee — Original marquee whose horizontal drift accelerates & subtly skews
 * in response to vertical scroll velocity, relaxing smoothly back to steady motion.
 */
export function ScrollVelocityMarquee({
  text,
  baseSpeedPxPerSec = 42,
  className,
  style,
}: ScrollVelocityMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion || paused) return;

    let lastY = window.scrollY;
    let vel = 0;
    let offsetX = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const onScroll = () => {
      const y = window.scrollY;
      vel += (y - lastY) * 0.45;
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      vel *= 0.9;
      const halfWidth = Math.max(1, track.scrollWidth * 0.5);
      offsetX -= (baseSpeedPxPerSec + clamp(vel * 4, -220, 220)) * dt;
      if (offsetX <= -halfWidth) offsetX += halfWidth;
      if (offsetX > 0) offsetX -= halfWidth;
      const skew = clamp(vel * 0.14, -8, 8);
      track.style.transform = `translate3d(${offsetX}px, 0, 0) skewX(${skew}deg)`;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [baseSpeedPxPerSec, reducedMotion, paused]);

  const chunks = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div
      className={cx('cml-scroll-velocity-marquee', className)}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '12px 0',
        ...style,
      }}
    >
      <div
        style={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          maskImage: 'linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent)',
        }}
      >
        <div
          ref={trackRef}
          style={{
            display: 'flex',
            gap: 44,
            width: 'max-content',
            willChange: reducedMotion ? 'auto' : 'transform',
          }}
        >
          {chunks.map((i) => (
            <span
              key={i}
              aria-hidden={i > 0}
              style={{
                fontSize: 'clamp(1.25rem, 2.5vw, 1.9rem)',
                fontWeight: 650,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
                color: 'var(--cml-text-muted, #a8b3c4)',
              }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>
      {!reducedMotion && (
        <button
          type="button"
          className="cml-focusable"
          onClick={() => setPaused((p) => !p)}
          style={{
            flexShrink: 0,
            padding: '5px 12px',
            fontSize: 11.5,
            fontWeight: 550,
            color: '#f1f5f9',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: 999,
            cursor: 'pointer',
          }}
        >
          {paused ? 'Play' : 'Pause'}
        </button>
      )}
    </div>
  );
}
