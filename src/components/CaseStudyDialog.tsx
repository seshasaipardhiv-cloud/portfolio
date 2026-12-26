import { useEffect, useRef, useState } from 'react';
import type { ProjectVisual } from '../data/portfolio';
import { ParkWiseDiagram } from './ParkWiseDiagram';

export interface DialogPayload {
  kicker: string;
  title: string;
  subtitle?: string;
  summary: string;
  story?: string;
  accent?: string;
  bullets?: string[];
  honestLimit?: string;
  tags?: string[];
  metrics?: Array<{ label: string; value: string; note?: string }>;
  visuals?: ProjectVisual[];
  repoUrl?: string;
  repoLabel?: string;
}

interface CaseStudyDialogProps {
  item: DialogPayload | null;
  onClose: () => void;
}

let cachedSupportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

/**
 * Editorial Monograph <dialog> viewer with multi-visual gallery switcher,
 * verified metrics, honest limitations callout, light-dismiss, and smooth exit fallback.
 */
export function CaseStudyDialog({ item, onClose }: CaseStudyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [visualIdx, setVisualIdx] = useState(0);

  useEffect(() => {
    setVisualIdx(0);
  }, [item]);

  const animatedClose = async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const anims = dialog.getAnimations({ subtree: true });
      if (anims.length > 0) {
        await Promise.race([
          Promise.allSettled(anims.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 320)),
        ]);
      }
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (item) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [item]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void animatedClose();
    };
    const handleNativeClose = () => onClose();
    const supportsClosedBy =
      typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) void animatedClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleNativeClose);
    if (!supportsClosedBy) dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleNativeClose);
      if (!supportsClosedBy) dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose]);

  const activeVisual = item?.visuals?.[visualIdx] ?? item?.visuals?.[0];

  return (
    <dialog
      ref={dialogRef}
      className="pf-dialog"
      aria-labelledby="pf-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {item && (
        <div className="pf-dialog-body">
          <div className="pf-dialog-head">
            <div>
              <span
                className="pf-kicker"
                style={{ color: item.accent ?? 'var(--pf-champagne)', marginBottom: 6 }}
              >
                {item.kicker}
              </span>
              <h3 id="pf-dialog-title" className="pf-dialog-title">
                {item.title}
              </h3>
              {item.subtitle && <p className="pf-dialog-subtitle">{item.subtitle}</p>}
            </div>
            <button
              type="button"
              className="pf-dialog-close cml-focusable"
              onClick={() => void animatedClose()}
              aria-label="Close case study"
            >
              Close
            </button>
          </div>

          {activeVisual && (
            <div className="pf-dialog-media">
              {item.visuals && item.visuals.length > 1 && (
                <div className="pf-media-tabs" role="group" aria-label="Case study visuals">
                  {item.visuals.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      className="pf-media-chip cml-focusable"
                      aria-pressed={idx === visualIdx}
                      onClick={() => setVisualIdx(idx)}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              )}
              {activeVisual.customDiagram === 'parkwise' ? (
                <ParkWiseDiagram />
              ) : (
                <figure style={{ margin: 0 }}>
                  <img
                    src={activeVisual.src}
                    alt={activeVisual.alt}
                    className="pf-dialog-img"
                  />
                  <figcaption className="pf-fig-caption">{activeVisual.caption}</figcaption>
                </figure>
              )}
            </div>
          )}

          <p className="pf-dialog-lead">{item.summary}</p>
          {item.story && <p className="pf-dialog-copy">{item.story}</p>}

          {item.metrics && item.metrics.length > 0 && (
            <div className="pf-dialog-metrics">
              {item.metrics.map((m) => (
                <div key={m.label} className="pf-metric-box">
                  <div className="pf-metric-val" style={{ color: item.accent ?? 'var(--pf-champagne)' }}>
                    {m.value}
                  </div>
                  <div className="pf-metric-lbl">{m.label}</div>
                  {m.note && <div className="pf-metric-note">{m.note}</div>}
                </div>
              ))}
            </div>
          )}

          {item.bullets && item.bullets.length > 0 && (
            <div style={{ marginTop: 22 }}>
              <div className="pf-kicker" style={{ marginBottom: 10 }}>
                Key Engineering &amp; Research Contributions
              </div>
              <ul className="pf-dialog-list">
                {item.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          {item.honestLimit && (
            <div className="pf-limit-box">
              <strong>Honest Claim Boundary:</strong> {item.honestLimit}
            </div>
          )}

          <div className="pf-dialog-footer">
            {item.tags && item.tags.length > 0 && (
              <div className="pf-tag-row" style={{ marginTop: 0 }}>
                {item.tags.map((t) => (
                  <span key={t} className="pf-tag">
                    {t}
                  </span>
                ))}
              </div>
            )}
            {item.repoUrl && (
              <a
                href={item.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="pf-repo-btn cml-focusable"
              >
                View on GitHub ↗
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
