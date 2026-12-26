import React from 'react';
import { cx, usePrefersReducedMotion } from '../utils/motion-utils';

export interface ShimmerBorderButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accent highlight sweeping around the border. */
  accent?: string;
}

/**
 * ShimmerBorderButton — Original rotating conic-gradient border button using pure CSS @property.
 */
export function ShimmerBorderButton({
  accent = 'var(--cml-accent, #5eead4)',
  className,
  style,
  children,
  ...rest
}: ShimmerBorderButtonProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <button
      type={rest.type ?? 'button'}
      className={cx('cml-shimmer-border-btn cml-focusable', className)}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '12px 24px',
        borderRadius: 999,
        color: 'var(--cml-text, #f3f5f8)',
        fontSize: 14,
        fontWeight: 600,
        cursor: 'pointer',
        border: '1.5px solid transparent',
        backgroundImage: `linear-gradient(var(--cml-surface, #141821), var(--cml-surface, #141821)), conic-gradient(from var(--cml-border-angle, 0deg), rgba(255,255,255,0.14) 0deg, ${accent} 70deg, rgba(255,255,255,0.14) 140deg)`,
        backgroundOrigin: 'border-box',
        backgroundClip: 'padding-box, border-box',
        animation: reducedMotion ? undefined : 'cml-shimmer-spin 3.8s linear infinite',
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
