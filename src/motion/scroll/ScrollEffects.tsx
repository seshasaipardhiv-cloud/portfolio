import React, { useEffect, useRef } from 'react';
import { clamp, cx, supportsScrollTimeline, usePrefersReducedMotion } from '../utils/motion-utils';

/**
 * ScrollProgressBar — Fixed top reading progress indicator.
 * Uses native CSS Scroll-Driven Animations where supported with passive scroll fallback.
 */
export function ScrollProgressBar({ color = 'var(--cml-accent, #5eead4)' }: { color?: string }) {
  const barRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = barRef.current;
    if (!el || reducedMotion || supportsScrollTimeline()) return;

    const onScroll = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = clamp(window.scrollY / scrollable, 0, 1);
      el.style.transform = `scaleX(${pct})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="cml-scroll-progress-native"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: 3,
        background: color,
        transformOrigin: '0 50%',
        zIndex: 60,
        pointerEvents: 'none',
      }}
    />
  );
}

export interface ParallaxStageProps {
  /** Vertical travel in pixels from entry to exit. */
  fromY?: number;
  toY?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * ParallaxStage — Native view-timeline parallax layer with IntersectionObserver fallback.
 */
export function ParallaxStage({
  fromY = 42,
  toY = -42,
  className,
  style,
  children,
}: ParallaxStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion || supportsScrollTimeline()) return;

    let active = false;
    const update = () => {
      if (!active) return;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const pct = clamp((window.innerHeight - rect.top) / Math.max(1, total), 0, 1);
      const y = fromY + (toY - fromY) * pct;
      el.style.transform = `translate3d(0, ${y}px, 0)`;
    };

    const io = new IntersectionObserver((entries) => {
      active = Boolean(entries[0]?.isIntersecting);
      if (active) update();
    });
    io.observe(el);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, [fromY, toY, reducedMotion]);

  return (
    <div
      ref={ref}
      className={cx(!reducedMotion && 'cml-parallax-native', className)}
      style={
        {
          '--cml-parallax-from': `${fromY}px`,
          '--cml-parallax-to': `${toY}px`,
          ...style,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}

/**
 * ClipIrisReveal — Circular clip-path reveal tied to scroll entry (native CSS view-timeline).
 * Note: keep focusable elements inside a non-clipped wrapper so focus rings stay visible.
 */
export function ClipIrisReveal({
  className,
  style,
  children,
}: {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <div className={cx(!reducedMotion && 'cml-iris-native', className)} style={style}>
      {children}
    </div>
  );
}

/**
 * StackedDepthCard — Sticky card that scales gently down as the next card scrolls over it.
 */
export function StackedDepthCard({
  topOffset = 88,
  className,
  style,
  children,
}: {
  topOffset?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <div
      className={cx(!reducedMotion && 'cml-depth-card-native', className)}
      style={{
        position: 'sticky',
        top: topOffset,
        borderRadius: 24,
        background: 'var(--cml-surface, #141821)',
        border: '1px solid var(--cml-border, rgba(255,255,255,0.12))',
        padding: 28,
        transformOrigin: '50% 0%',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * StickyHorizontalTrack — Native swipeable horizontal snap rail (zero touch-hijack JS).
 */
export function StickyHorizontalTrack({
  ariaLabel = 'Featured items',
  className,
  style,
  children,
}: {
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      className={cx('cml-horizontal-track cml-focusable', className)}
      style={{
        display: 'flex',
        gap: 18,
        overflowX: 'auto',
        scrollSnapType: 'x mandatory',
        padding: '8px 4px 16px',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
