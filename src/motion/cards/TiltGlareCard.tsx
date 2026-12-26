import React, { useState } from 'react';
import { clamp, cx, useIsCoarsePointer, usePrefersReducedMotion } from '../utils/motion-utils';

export interface TiltGlareCardProps {
  /** Maximum tilt angle in degrees. Defaults to 10. */
  maxTilt?: number;
  /** Specular glare intensity between 0 and 0.4. */
  glareOpacity?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * TiltGlareCard — Original 3D perspective tilt card with pointer-tracked specular glare.
 * Automatically relaxes to flat hover state on coarse touch screens and reduced motion.
 */
export function TiltGlareCard({
  maxTilt = 10,
  glareOpacity = 0.22,
  className,
  style,
  children,
}: TiltGlareCardProps) {
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const reducedMotion = usePrefersReducedMotion();
  const coarsePointer = useIsCoarsePointer();
  const enabled = !reducedMotion && !coarsePointer;

  return (
    <div
      className={cx('cml-tilt-glare-card', className)}
      onPointerMove={(e) => {
        if (!enabled) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
        setState({
          rx: (0.5 - py) * maxTilt * 2,
          ry: (px - 0.5) * maxTilt * 2,
          gx: px * 100,
          gy: py * 100,
          active: true,
        });
      }}
      onPointerLeave={() => setState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--cml-radius-md, 16px)',
        background: 'var(--cml-surface, #141821)',
        border: '1px solid var(--cml-border, rgba(255,255,255,0.12))',
        transform: enabled
          ? `perspective(900px) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`
          : 'none',
        transition: state.active
          ? 'transform 80ms linear'
          : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: enabled && state.active ? 'transform' : 'auto',
        ...style,
      }}
    >
      {children}
      {enabled && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: state.active ? 1 : 0,
            background: `radial-gradient(circle at ${state.gx}% ${state.gy}%, rgba(255,255,255,${glareOpacity}), transparent 62%)`,
            transition: 'opacity 220ms ease',
          }}
        />
      )}
    </div>
  );
}
