import React, { useEffect, useRef, useState } from 'react';
import { clamp, cx, usePrefersReducedMotion } from '../utils/motion-utils';

export interface LiquidMetalButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label?: string;
  activeLabel?: string;
  /** Metal palette stops [highlight, mid, shadow]. */
  palette?: [string, string, string];
  /** Enable press-and-hold harmonic bar & ripple state. */
  holdInteractive?: boolean;
  /** Fires when a hold press completes (>= holdDurationMs) or on click if not holdInteractive. */
  onHoldComplete?: () => void;
  /** Duration in ms to hold before triggering onHoldComplete. */
  holdDurationMs?: number;
  /** Show subtle 5-bar waveform inside button (e.g. voice CTA). */
  showBars?: boolean;
}

/**
 * LiquidMetalButton — Original pointer-reactive metallic CTA button with
 * specular sheen drift, expanding concentric pulse rings on press/hold,
 * and optional voice waveform bars. Works via pointer, touch, and keyboard Space/Enter.
 */
export function LiquidMetalButton({
  label = 'Hold to speak',
  activeLabel = 'Listening…',
  palette = ['#fef08a', '#eab308', '#a16207'],
  holdInteractive = true,
  onHoldComplete,
  holdDurationMs = 900,
  showBars = true,
  className,
  style,
  onClick,
  ...rest
}: LiquidMetalButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [pointer, setPointer] = useState({ x: 50, y: 50, hovered: false });
  const [holding, setHolding] = useState(false);
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const nextRippleId = useRef(0);

  const spawnRipple = (xPct: number, yPct: number) => {
    if (reducedMotion) return;
    const id = ++nextRippleId.current;
    setRipples((prev) => [...prev.slice(-2), { id, x: xPct, y: yPct }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 680);
  };

  const clearHold = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  useEffect(() => clearHold, []);

  const beginHold = (xPct = 50, yPct = 50) => {
    spawnRipple(xPct, yPct);
    if (!holdInteractive) return;
    setHolding(true);
    clearHold();
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      onHoldComplete?.();
    }, holdDurationMs);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={cx('cml-liquid-metal-btn cml-focusable', className)}
      aria-pressed={holdInteractive ? holding : undefined}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
        const y = clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);
        setPointer({ x, y, hovered: true });
      }}
      onPointerLeave={() => {
        setPointer((p) => ({ ...p, hovered: false }));
        clearHold();
      }}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
        const y = clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);
        beginHold(x, y);
      }}
      onPointerUp={clearHold}
      onPointerCancel={clearHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          beginHold(50, 50);
        }
        rest.onKeyDown?.(e);
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') clearHold();
        rest.onKeyUp?.(e);
      }}
      onClick={onClick}
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: '13px 26px',
        borderRadius: 999,
        border: '1px solid rgba(255, 255, 255, 0.32)',
        color: '#1f1604',
        fontSize: 14,
        fontWeight: 650,
        letterSpacing: '-0.01em',
        cursor: 'pointer',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        background: `radial-gradient(120% 180% at ${pointer.x}% ${pointer.y}%, ${palette[0]} 0%, ${palette[1]} 48%, ${palette[2]} 100%)`,
        boxShadow: holding
          ? `0 0 0 4px rgba(234, 179, 8, 0.28), 0 12px 30px rgba(161, 98, 7, 0.42)`
          : pointer.hovered
            ? '0 10px 26px rgba(161, 98, 7, 0.38)'
            : '0 6px 18px rgba(0, 0, 0, 0.28)',
        transform: holding && !reducedMotion ? 'scale(0.965)' : 'scale(1)',
        transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease',
        ...style,
      }}
      {...rest}
    >
      {/* Concentric ripple rings */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: `${r.x}%`,
            top: `${r.y}%`,
            width: 80,
            height: 80,
            borderRadius: '50%',
            border: '2px solid rgba(255, 255, 255, 0.72)',
            pointerEvents: 'none',
            animation: 'cml-wave-ripple 650ms ease-out forwards',
          }}
        />
      ))}

      {showBars && (
        <span
          aria-hidden="true"
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 2.5,
            height: 16,
          }}
        >
          {[0.45, 0.85, 1, 0.72, 0.5].map((h, i) => (
            <span
              key={i}
              style={{
                width: 2.5,
                height: holding && !reducedMotion ? 16 : pointer.hovered ? 6 + h * 8 : 5 + h * 4,
                borderRadius: 99,
                background: '#2b1e05',
                opacity: holding || pointer.hovered ? 0.92 : 0.65,
                transition: 'height 180ms ease, opacity 180ms ease',
                transformOrigin: 'center',
                animation:
                  holding && !reducedMotion
                    ? `cml-pulse-dot ${0.65 + (i % 3) * 0.14}s ease-in-out ${i * 70}ms infinite`
                    : undefined,
              }}
            />
          ))}
        </span>
      )}

      <span style={{ position: 'relative', zIndex: 1 }}>
        {holding ? activeLabel : label}
      </span>
    </button>
  );
}
