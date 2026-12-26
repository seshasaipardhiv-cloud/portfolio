import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../motion/utils/motion-utils';

/**
 * IntroCurtain — Brief luxury opening reveal displaying "Pardhiv Sesha Sai"
 * with a champagne hairline wipe before parting smoothly to reveal the hero.
 * Immediately skipped under prefers-reduced-motion.
 */
export function IntroCurtain() {
  const reducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<'in' | 'lift' | 'done'>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'done'
      : 'in',
  );

  useEffect(() => {
    if (reducedMotion) {
      setStage('done');
      return;
    }
    const t1 = window.setTimeout(() => setStage('lift'), 820);
    const t2 = window.setTimeout(() => setStage('done'), 1560);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reducedMotion]);

  if (stage === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`pf-curtain${stage === 'lift' ? ' pf-curtain--lift' : ''}`}
    >
      <div className="pf-curtain-inner">
        <div className="pf-curtain-eyebrow">PORTFOLIO · 2026</div>
        <div className="pf-curtain-name">
          Pardhiv <span>Sesha Sai</span>
        </div>
        <div className="pf-curtain-bar">
          <span className="pf-curtain-bar-fill" />
        </div>
      </div>
    </div>
  );
}
