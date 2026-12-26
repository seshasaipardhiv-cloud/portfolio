import React from 'react';
import { clamp, cx, usePrefersReducedMotion } from '../utils/motion-utils';

export interface OrbitalRingLoaderProps {
  size?: number;
  label?: string;
  color?: string;
  className?: string;
}

/**
 * OrbitalRingLoader — Semantic indeterminate native <progress> spinner.
 * Uses conic-gradient trail + background-clip: border-area with mask-image fallback,
 * forced-colors support, and slowed reduced-motion rotation.
 */
export function OrbitalRingLoader({
  size = 40,
  label = 'Loading',
  color,
  className,
}: OrbitalRingLoaderProps) {
  return (
    <progress
      aria-label={label}
      className={cx('cml-spinner', className)}
      style={
        {
          '--cml-spinner-size': `${size}px`,
          '--cml-spinner-color': color,
        } as React.CSSProperties
      }
    />
  );
}

export interface LiquidProgressBarProps {
  /** Normalized progress 0..100. */
  value: number;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * LiquidProgressBar — Accessible determinate progress bar with subtle specular sweep.
 */
export function LiquidProgressBar({
  value,
  label = 'Progress',
  className,
  style,
}: LiquidProgressBarProps) {
  const pct = clamp(value, 0, 100);
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cx('cml-liquid-progress', className)}
      style={{
        position: 'relative',
        height: 10,
        borderRadius: 999,
        overflow: 'hidden',
        background: 'rgba(255, 255, 255, 0.08)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        ...style,
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${pct}%`,
          borderRadius: 999,
          background:
            'linear-gradient(90deg, var(--cml-accent, #5eead4) 0%, var(--cml-accent-2, #60a5fa) 50%, var(--cml-accent, #5eead4) 100%)',
          backgroundSize: '200% 100%',
          animation: reducedMotion ? undefined : 'cml-shimmer-sweep 2.6s linear infinite',
          transition: reducedMotion ? 'none' : 'width 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    </div>
  );
}

export interface SkeletonSweepProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number | string;
  className?: string;
}

/**
 * SkeletonSweep — Lightweight compositor-friendly placeholder shimmer.
 */
export function SkeletonSweep({
  width = '100%',
  height = 18,
  borderRadius = 8,
  className,
}: SkeletonSweepProps) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <div
      aria-hidden="true"
      className={cx('cml-skeleton-sweep', className)}
      style={{
        width,
        height,
        borderRadius,
        backgroundImage:
          'linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.06) 75%)',
        backgroundSize: '200% 100%',
        animation: reducedMotion ? undefined : 'cml-shimmer-sweep 1.8s ease-in-out infinite',
      }}
    />
  );
}

export interface ArcProgressGaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  color?: string;
}

/**
 * ArcProgressGauge — Original SVG circular progress gauge with smooth stroke-dashoffset transition.
 */
export function ArcProgressGauge({
  value,
  size = 84,
  strokeWidth = 7,
  label = 'Completion',
  color = 'var(--cml-accent, #5eead4)',
}: ArcProgressGaugeProps) {
  const pct = clamp(value, 0, 100);
  const r = (size - strokeWidth) * 0.5;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ position: 'relative', width: size, height: size, display: 'inline-grid', placeItems: 'center' }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size * 0.5}
          cy={size * 0.5}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size * 0.5}
          cy={size * 0.5}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size * 0.5} ${size * 0.5})`}
          style={{
            transition: reducedMotion ? 'none' : 'stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          fontSize: 13,
          fontWeight: 650,
          fontVariantNumeric: 'tabular-nums',
          color: 'var(--cml-text, #f3f5f8)',
        }}
      >
        {Math.round(pct)}%
      </span>
    </div>
  );
}

/**
 * PulseDotsLoader — Subtle three-dot inline status indicator.
 */
export function PulseDotsLoader({ label = 'Processing' }: { label?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <span role="status" aria-label={label} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: 'var(--cml-accent, #5eead4)',
            animation: reducedMotion ? undefined : `cml-pulse-dot 1.2s ease-in-out ${i * 160}ms infinite`,
            opacity: reducedMotion ? 0.85 : undefined,
          }}
        />
      ))}
    </span>
  );
}
