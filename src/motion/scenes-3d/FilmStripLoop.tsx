import React, { useState } from 'react';
import { cx, usePrefersReducedMotion } from '../utils/motion-utils';

export interface FilmStripLoopProps {
  /** Large headline / wordmark layered against the moving strip. */
  wordmark?: string;
  /** Labels for each frame cell along the perforated strip. */
  frames?: string[];
  /** Accent tint for alternating frame highlights. */
  accent?: string;
  /** Seconds per complete strip cycle. Defaults to 22. */
  durationSec?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * FilmStripLoop — Original CSS/SVG perforated strip loop interlaced across a bold wordmark.
 * Lightweight alternative to heavy 3D spline video reels, with explicit WCAG Pause/Play control.
 */
export function FilmStripLoop({
  wordmark = 'CINEMA',
  frames = ['01 / CUT', '02 / PAN', '03 / RACK', '04 / DOLLY', '05 / FADE', '06 / LOCK'],
  accent = '#5eead4',
  durationSec = 22,
  className,
  style,
}: FilmStripLoopProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const doubled = [...frames, ...frames];

  return (
    <div
      className={cx('cml-film-strip-loop', className)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 240,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 24,
        background: '#0a0c10',
        border: '1px solid rgba(255,255,255,0.1)',
        ...style,
      }}
    >
      {/* Background bold typography */}
      <div
        aria-label={wordmark}
        style={{
          fontSize: 'clamp(3.2rem, 11vw, 7rem)',
          fontWeight: 800,
          letterSpacing: '0.06em',
          color: 'rgba(248, 250, 252, 0.92)',
          lineHeight: 1,
          userSelect: 'none',
          zIndex: 1,
        }}
      >
        {wordmark}
      </div>

      {/* Tilted perforated film strip looping across the plane */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '-10%',
          right: '-10%',
          top: '50%',
          transform: 'translateY(-50%) rotate(-7deg)',
          zIndex: 2,
          pointerEvents: 'none',
          background: 'rgba(18, 20, 26, 0.88)',
          borderTop: '2px solid rgba(255,255,255,0.18)',
          borderBottom: '2px solid rgba(255,255,255,0.18)',
          padding: '8px 0',
          boxShadow: '0 24px 50px rgba(0,0,0,0.55)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 10,
            width: 'max-content',
            animation: reducedMotion
              ? undefined
              : `cml-marquee-x ${durationSec}s linear infinite`,
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {doubled.map((label, idx) => (
            <div
              key={`${label}-${idx}`}
              style={{
                width: 132,
                height: 62,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                letterSpacing: '0.08em',
                color: idx % 2 === 0 ? accent : '#cbd5e1',
                background:
                  idx % 2 === 0
                    ? `linear-gradient(135deg, ${accent}24, rgba(15,23,42,0.85))`
                    : 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.16)',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      {!reducedMotion && (
        <button
          type="button"
          className="cml-focusable"
          onClick={() => setPaused((p) => !p)}
          style={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            zIndex: 3,
            padding: '5px 10px',
            fontSize: 12,
            color: '#e2e8f0',
            background: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 999,
            cursor: 'pointer',
          }}
        >
          {paused ? 'Play reel' : 'Pause reel'}
        </button>
      )}
    </div>
  );
}
