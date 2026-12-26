import React, { useEffect, useState } from 'react';
import { cx } from '../utils/motion-utils';

export interface ChapterItem {
  id: string;
  label: string;
}

export interface ScrollChapterRailProps {
  chapters: ChapterItem[];
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ScrollChapterRail — Original sticky chapter index using IntersectionObserver scroll-spy.
 */
export function ScrollChapterRail({ chapters, className, style }: ScrollChapterRailProps) {
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? '');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const targets = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0 },
    );

    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [chapters]);

  return (
    <nav
      aria-label="Page chapters"
      className={cx('cml-chapter-rail', className)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '12px 14px',
        borderLeft: '1px solid var(--cml-border, rgba(255,255,255,0.12))',
        ...style,
      }}
    >
      {chapters.map((chapter) => {
        const current = chapter.id === activeId;
        return (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            aria-current={current ? 'location' : undefined}
            className="cml-focusable"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: current ? 600 : 450,
              color: current ? 'var(--cml-text, #f3f5f8)' : 'var(--cml-text-muted, #98a2b3)',
              textDecoration: 'none',
              transform: current ? 'translateX(4px)' : 'translateX(0)',
              transition: 'color 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: current ? 14 : 6,
                height: 2,
                borderRadius: 99,
                background: current ? 'var(--cml-accent, #5eead4)' : 'rgba(255,255,255,0.24)',
                transition: 'width 220ms ease, background-color 180ms ease',
              }}
            />
            {chapter.label}
          </a>
        );
      })}
    </nav>
  );
}
