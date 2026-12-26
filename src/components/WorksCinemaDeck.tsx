import { useEffect, useRef, useState } from 'react';
import type { WorkProject } from '../data/portfolio';
import { ParkWiseDiagram } from './ParkWiseDiagram';
import { useInView, usePageVisible, usePrefersReducedMotion } from '../motion/utils/motion-utils';

interface WorksCinemaDeckProps {
  projects: WorkProject[];
  onInspect: (project: WorkProject) => void;
}

const SLIDE_DURATION_MS = 6200;

/**
 * WorksCinemaDeck — Full-bleed luxury interactive project slideshow with smooth
 * cross-slide choreography, animated progress line, keyboard ArrowLeft/ArrowRight
 * navigation, Prev/Next buttons, explicit WCAG Pause/Play control, and calm static
 * layout under prefers-reduced-motion.
 */
export function WorksCinemaDeck({ projects, onInspect }: WorksCinemaDeckProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(wrapRef);
  const pageVisible = usePageVisible();

  const total = projects.length;
  const current = projects[active] ?? projects[0];
  const visual = current.visuals[0];
  const isLightPlot = visual?.src?.includes('kairos-') || visual?.src?.includes('proteindna-');

  const go = (nextIdx: number) => {
    setActive((nextIdx + total) % total);
    setProgress(0);
  };

  useEffect(() => {
    if (reducedMotion || paused || hovered || !inView || !pageVisible) return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / SLIDE_DURATION_MS);
      setProgress(pct);
      if (pct >= 1) {
        setActive((a) => (a + 1) % total);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion, paused, hovered, inView, pageVisible, total]);

  return (
    <div
      ref={wrapRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured works cinema slideshow"
      tabIndex={0}
      className="pf-cinema cml-focusable"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          go(active + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          go(active - 1);
        }
      }}
    >
      {/* Animated ambient aura keyed to active slide accent */}
      <div
        aria-hidden="true"
        className="pf-cinema-glow"
        style={{
          background: `radial-gradient(60% 70% at 74% 48%, ${current.accent}28, transparent 70%)`,
        }}
      />

      <div key={current.id} className="pf-cinema-stage">
        <div className="pf-cinema-copy">
          <div className="pf-cinema-meta">
            <span style={{ color: current.accent, fontWeight: 700 }}>
              {current.index} / 0{total}
            </span>
            <span>·</span>
            <span>{current.categoryLabel}</span>
            <span>·</span>
            <span>{current.year}</span>
          </div>

          <h3 className="pf-cinema-title">{current.title}</h3>
          <p className="pf-cinema-tagline">{current.tagline}</p>

          <div className="pf-cinema-metrics">
            {current.metrics.slice(0, 3).map((m) => (
              <div key={m.label}>
                <div className="pf-cinema-metric-val" style={{ color: current.accent }}>
                  {m.value}
                </div>
                <div className="pf-cinema-metric-lbl">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="pf-cinema-actions">
            <button
              type="button"
              className="pf-cinema-primary cml-focusable"
              onClick={() => onInspect(current)}
              style={{ background: current.accent, color: '#0c0d10' }}
            >
              Open monograph →
            </button>
            {current.repoUrl && (
              <a
                href={current.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="pf-repo-btn cml-focusable"
              >
                GitHub ↗
              </a>
            )}
          </div>
        </div>

        <div className="pf-cinema-visual">
          {visual?.customDiagram === 'parkwise' ? (
            <ParkWiseDiagram />
          ) : (
            <div className={`pf-cinema-frame${isLightPlot ? ' pf-cinema-frame--light' : ''}`}>
              <img
                src={visual?.src}
                alt={visual?.alt ?? current.title}
                className={`pf-cinema-img${isLightPlot ? ' pf-cinema-img--contain' : ''}`}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Slide Bar & Accessible Controls */}
      <div className="pf-cinema-bar">
        <div className="pf-cinema-tabs" role="tablist" aria-label="Select project slide">
          {projects.map((p, idx) => {
            const isActive = idx === active;
            return (
              <button
                key={p.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                className={`pf-cinema-tab cml-focusable${isActive ? ' is-active' : ''}`}
                onClick={() => go(idx)}
              >
                <span className="pf-cinema-tab-idx">{p.index}</span>
                <span className="pf-cinema-tab-lbl">{p.title}</span>
                <span className="pf-cinema-tab-track" aria-hidden="true">
                  <span
                    className="pf-cinema-tab-fill"
                    style={{
                      background: p.accent,
                      transform: `scaleX(${isActive ? (reducedMotion ? 1 : progress) : 0})`,
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="pf-cinema-controls">
          <button
            type="button"
            aria-label="Previous project slide"
            className="pf-cinema-ctrl cml-focusable"
            onClick={() => go(active - 1)}
          >
            ←
          </button>
          {!reducedMotion && (
            <button
              type="button"
              className="pf-cinema-ctrl pf-cinema-ctrl--text cml-focusable"
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? 'Play' : 'Pause'}
            </button>
          )}
          <button
            type="button"
            aria-label="Next project slide"
            className="pf-cinema-ctrl cml-focusable"
            onClick={() => go(active + 1)}
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
