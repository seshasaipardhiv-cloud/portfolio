import React, { useEffect, useRef, useState } from 'react';
import { cx, useInView, usePageVisible, usePrefersReducedMotion } from '../utils/motion-utils';

export interface OrbitSlide {
  id: string;
  title: string;
  subtitle?: string;
  accent?: string;
  content?: React.ReactNode;
}

export interface OrbitRingCarouselProps {
  slides: OrbitSlide[];
  /** Ring radius in pixels. Defaults to 290. */
  radius?: number;
  /** Degrees per second auto-rotation speed. Defaults to 10. */
  autoRotateSpeed?: number;
  /** Card dimensions in pixels. */
  cardWidth?: number;
  cardHeight?: number;
  /** Tilt of the orbit plane in degrees. Defaults to -8. */
  tiltX?: number;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * OrbitRingCarousel — Original pure CSS 3D cylindrical ring carousel.
 * Zero Three.js bundle cost. Supports drag rotation, Previous/Next buttons,
 * ArrowLeft/ArrowRight keyboard control, pause-on-hover, explicit WCAG Pause/Play button,
 * and a calm horizontal snap grid under reduced motion.
 */
export function OrbitRingCarousel({
  slides,
  radius = 290,
  autoRotateSpeed = 10,
  cardWidth = 220,
  cardHeight = 144,
  tiltX = -8,
  ariaLabel = '3D showcase carousel',
  className,
  style,
}: OrbitRingCarouselProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(wrapRef);
  const pageVisible = usePageVisible();
  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const stepDeg = slides.length > 0 ? 360 / slides.length : 360;

  useEffect(() => {
    if (reducedMotion || paused || hovered || !inView || !pageVisible || slides.length === 0) {
      return;
    }
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!dragRef.current.active) {
        setAngle((a) => (a - autoRotateSpeed * dt) % 360);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, paused, hovered, inView, pageVisible, autoRotateSpeed, slides.length]);

  const rotateStep = (dir: 1 | -1) => {
    setAngle((a) => Math.round((a + dir * stepDeg) / stepDeg) * stepDeg);
  };

  if (reducedMotion) {
    return (
      <div
        ref={wrapRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        className={cx('cml-orbit-carousel-reduced', className)}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
          ...style,
        }}
      >
        {slides.map((slide) => (
          <article
            key={slide.id}
            style={{
              padding: 18,
              borderRadius: 16,
              background: 'var(--cml-surface, #141821)',
              border: '1px solid var(--cml-border, rgba(255,255,255,0.12))',
              color: 'var(--cml-text, #f3f5f8)',
            }}
          >
            {slide.content ?? (
              <>
                <div style={{ fontWeight: 650, fontSize: 15 }}>{slide.title}</div>
                {slide.subtitle && (
                  <div style={{ fontSize: 12.5, color: 'var(--cml-text-muted, #98a2b3)', marginTop: 4 }}>
                    {slide.subtitle}
                  </div>
                )}
              </>
            )}
          </article>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      className={cx('cml-orbit-carousel cml-focusable', className)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        dragRef.current.active = false;
      }}
      onPointerDown={(e) => {
        dragRef.current = { active: true, lastX: e.clientX };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.lastX;
        dragRef.current.lastX = e.clientX;
        setAngle((a) => a + dx * 0.35);
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          rotateStep(-1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          rotateStep(1);
        }
      }}
      style={{
        position: 'relative',
        minHeight: Math.max(300, cardHeight + 160),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: 'grab',
        ...style,
      }}
    >
      <div
        style={{
          perspective: 1100,
          width: '100%',
          height: cardHeight + 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: cardWidth,
            height: cardHeight,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${-radius * 0.4}px) rotateX(${tiltX}deg) rotateY(${angle}deg)`,
          }}
        >
          {slides.map((slide, idx) => {
            const slideAngle = idx * stepDeg;
            const relRad = ((slideAngle + angle) * Math.PI) / 180;
            const depth = (Math.cos(relRad) + 1) * 0.5;
            return (
              <div
                key={slide.id}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 16,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  background: slide.accent
                    ? `linear-gradient(155deg, ${slide.accent}2e, #0c1119 65%)`
                    : '#0e131b',
                  border: `1px solid ${slide.accent ? `${slide.accent}66` : 'rgba(255,255,255,0.18)'}`,
                  boxShadow: '0 20px 44px rgba(0, 0, 0, 0.5)',
                  color: '#f8fafc',
                  transform: `rotateY(${slideAngle}deg) translateZ(${radius}px)`,
                  opacity: 0.16 + Math.pow(depth, 1.45) * 0.84,
                  backfaceVisibility: 'hidden',
                }}
              >
                {slide.content ?? (
                  <>
                    <div
                      style={{
                        width: 28,
                        height: 3,
                        borderRadius: 99,
                        background: slide.accent ?? 'var(--cml-accent, #5eead4)',
                        marginBottom: 10,
                      }}
                    />
                    <div style={{ fontSize: 15, fontWeight: 650, letterSpacing: '-0.015em' }}>
                      {slide.title}
                    </div>
                    {slide.subtitle && (
                      <div style={{ fontSize: 12, color: '#a5b0c2', marginTop: 4 }}>
                        {slide.subtitle}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Accessible Controls (WCAG 2.2.2 Pause/Stop/Hide) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, zIndex: 2 }}>
        <button
          type="button"
          className="cml-focusable"
          aria-label="Previous slide"
          onClick={() => rotateStep(1)}
          style={controlBtnStyle}
        >
          Prev
        </button>
        <button
          type="button"
          className="cml-focusable"
          onClick={() => setPaused((p) => !p)}
          style={controlBtnStyle}
        >
          {paused ? 'Play' : 'Pause'}
        </button>
        <button
          type="button"
          className="cml-focusable"
          aria-label="Next slide"
          onClick={() => rotateStep(-1)}
          style={controlBtnStyle}
        >
          Next
        </button>
      </div>
    </div>
  );
}

const controlBtnStyle: React.CSSProperties = {
  padding: '6px 12px',
  fontSize: 12,
  fontWeight: 550,
  color: '#f1f5f9',
  background: 'rgba(255, 255, 255, 0.08)',
  border: '1px solid rgba(255, 255, 255, 0.16)',
  borderRadius: 999,
  cursor: 'pointer',
};
