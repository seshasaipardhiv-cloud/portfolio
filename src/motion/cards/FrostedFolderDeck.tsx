import React, { useEffect, useState } from 'react';
import { clamp, cx, useIsCoarsePointer, usePrefersReducedMotion } from '../utils/motion-utils';

export interface FolderDocument {
  id: string;
  title: string;
  meta?: string;
  accent?: string;
  onSelect?: () => void;
}

export interface FolderDeckItem {
  id: string;
  label: string;
  subtitle?: string;
  tint?: string;
  documents: FolderDocument[];
}

export interface FrostedFolderDeckProps {
  folders: FolderDeckItem[];
  /** Visual surface preset matching light editorial paper or dark UI shells. */
  variant?: 'paper' | 'obsidian';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * FrostedFolderDeck — Original frosted-glass folder stack interaction.
 * Hover gently tilts the glass pocket toward the pointer; clicking or pressing
 * Enter/Space fans the enclosed sheets upward like a hand of cards.
 * Pressing Escape closes the open folder. Zero external dependencies.
 */
export function FrostedFolderDeck({
  folders,
  variant = 'paper',
  className,
  style,
}: FrostedFolderDeckProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [tilt, setTilt] = useState<Record<string, { rx: number; ry: number }>>({});
  const reducedMotion = usePrefersReducedMotion();
  const coarsePointer = useIsCoarsePointer();

  useEffect(() => {
    if (!openId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openId]);

  const isPaper = variant === 'paper';
  const surfaceBg = isPaper ? '#f4efe6' : '#0f131b';
  const ink = isPaper ? '#1e232a' : '#f3f5f8';
  const muted = isPaper ? '#5c6470' : '#98a2b3';
  const glassFill = isPaper ? 'rgba(255, 255, 255, 0.56)' : 'rgba(255, 255, 255, 0.08)';
  const glassBorder = isPaper ? 'rgba(30, 35, 42, 0.12)' : 'rgba(255, 255, 255, 0.16)';

  return (
    <div
      className={cx('cml-folder-deck', className)}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 28,
        padding: 32,
        borderRadius: 24,
        background: surfaceBg,
        color: ink,
        ...style,
      }}
    >
      {folders.map((folder) => {
        const isOpen = openId === folder.id;
        const rot = tilt[folder.id] ?? { rx: 0, ry: 0 };
        const count = folder.documents.length;

        return (
          <div
            key={folder.id}
            style={{
              position: 'relative',
              perspective: 900,
              paddingTop: 48,
            }}
            onPointerMove={(e) => {
              if (reducedMotion || coarsePointer) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const px = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
              const py = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
              setTilt((prev) => ({
                ...prev,
                [folder.id]: { rx: -py * 14, ry: px * 16 },
              }));
            }}
            onPointerLeave={() => {
              setTilt((prev) => ({ ...prev, [folder.id]: { rx: 0, ry: 0 } }));
            }}
          >
            {/* Fanned interior sheets */}
            <div
              aria-hidden={!isOpen}
              style={{
                position: 'absolute',
                left: 10,
                right: 10,
                top: 44,
                height: 112,
                zIndex: isOpen ? 5 : 1,
                pointerEvents: isOpen ? 'auto' : 'none',
              }}
            >
              {folder.documents.map((doc, idx) => {
                const spread = count > 1 ? idx - (count - 1) / 2 : 0;
                const translateX = isOpen ? spread * 34 : spread * 8;
                const translateY = isOpen ? -114 - Math.abs(spread) * 6 : -14 - idx * 5;
                const rotate = isOpen ? spread * 8 : spread * 2;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    className="cml-focusable"
                    onClick={() => doc.onSelect?.()}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      padding: '12px 14px',
                      borderRadius: 12,
                      textAlign: 'left',
                      background: isPaper ? '#fffdf8' : '#1b2333',
                      border: `1px solid ${glassBorder}`,
                      boxShadow: isPaper
                        ? '0 10px 24px rgba(15, 23, 42, 0.14)'
                        : '0 14px 32px rgba(0, 0, 0, 0.48)',
                      color: ink,
                      cursor: 'pointer',
                      transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg)`,
                      transformOrigin: '50% 100%',
                      opacity: isOpen ? 1 : 0.72,
                      transition: reducedMotion
                        ? 'opacity 140ms ease'
                        : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
                    }}
                  >
                    <div
                      style={{
                        width: 24,
                        height: 3,
                        borderRadius: 99,
                        background: doc.accent ?? folder.tint ?? 'var(--cml-accent, #38bdf8)',
                        marginBottom: 8,
                      }}
                    />
                    <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25 }}>
                      {doc.title}
                    </div>
                    {doc.meta && (
                      <div style={{ fontSize: 11, color: muted, marginTop: 4 }}>{doc.meta}</div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Frosted glass folder trigger */}
            <button
              type="button"
              aria-expanded={isOpen}
              className="cml-focusable"
              onClick={() => setOpenId((cur) => (cur === folder.id ? null : folder.id))}
              style={{
                position: 'relative',
                zIndex: 2,
                width: '100%',
                minHeight: 146,
                padding: '20px 20px 18px',
                borderRadius: 18,
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                background: glassFill,
                backdropFilter: 'blur(18px) saturate(1.25)',
                WebkitBackdropFilter: 'blur(18px) saturate(1.25)',
                border: `1px solid ${glassBorder}`,
                boxShadow: isOpen
                  ? '0 22px 44px rgba(15, 23, 42, 0.18)'
                  : '0 10px 28px rgba(15, 23, 42, 0.1)',
                color: ink,
                cursor: 'pointer',
                transform: reducedMotion
                  ? 'none'
                  : `rotateX(${rot.rx}deg) rotateY(${rot.ry}deg) translateZ(${isOpen ? 10 : 0}px)`,
                transformStyle: 'preserve-3d',
                transition: reducedMotion
                  ? 'box-shadow 180ms ease'
                  : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease',
              }}
            >
              {/* Folder tab lip */}
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: -10,
                  left: 16,
                  width: 66,
                  height: 12,
                  borderRadius: '8px 8px 0 0',
                  background: folder.tint ?? glassFill,
                  border: `1px solid ${glassBorder}`,
                  borderBottom: 'none',
                }}
              />
              <span style={{ fontSize: 16, fontWeight: 650, letterSpacing: '-0.015em' }}>
                {folder.label}
              </span>
              <span style={{ fontSize: 12, color: muted, marginTop: 4 }}>
                {folder.subtitle ?? `${count} item${count === 1 ? '' : 's'}`}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
