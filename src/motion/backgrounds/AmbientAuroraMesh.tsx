import React from 'react';
import { cx, usePrefersReducedMotion } from '../utils/motion-utils';

export interface AmbientAuroraMeshProps {
  colors?: [string, string, string];
  background?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * AmbientAuroraMesh — Zero-JS-runtime pure CSS drifting mesh gradient background.
 * Ideal lightest-possible backdrop for dashboards, marketing pages, and mobile devices.
 */
export function AmbientAuroraMesh({
  colors = ['rgba(45, 212, 191, 0.28)', 'rgba(96, 165, 250, 0.26)', 'rgba(192, 132, 252, 0.22)'],
  background = '#0b0e14',
  className,
  style,
  children,
}: AmbientAuroraMeshProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={cx('cml-aurora-mesh', className)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background,
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          pointerEvents: 'none',
          background: `
            radial-gradient(45% 45% at 22% 28%, ${colors[0]} 0%, transparent 72%),
            radial-gradient(42% 48% at 76% 32%, ${colors[1]} 0%, transparent 72%),
            radial-gradient(48% 42% at 50% 80%, ${colors[2]} 0%, transparent 74%)
          `,
          filter: 'blur(36px)',
          animation: reducedMotion ? undefined : 'cml-aurora-drift 18s ease-in-out infinite',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
