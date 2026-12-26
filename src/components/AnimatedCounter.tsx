import { useEffect, useRef, useState } from 'react';
import { useInView, usePrefersReducedMotion } from '../motion/utils/motion-utils';

interface AnimatedCounterProps {
  /** Final formatted string fallback (shown immediately under reduced motion). */
  finalText: string;
  /** Target numeric value to count toward. */
  target: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * AnimatedCounter — Smooth eased numeric count-up triggered when entering viewport.
 * Renders exact finalText immediately under prefers-reduced-motion.
 */
export function AnimatedCounter({
  finalText,
  target,
  decimals = 0,
  suffix = '',
  prefix = '',
  durationMs = 1100,
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, '0px');
  const reducedMotion = usePrefersReducedMotion();
  const [val, setVal] = useState(reducedMotion ? finalText : `${prefix}0${suffix}`);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || finishedRef.current) {
      setVal(finalText);
      return;
    }
    if (!inView) return;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      if (t >= 1) {
        finishedRef.current = true;
        setVal(finalText);
      } else {
        const formatted =
          decimals > 0
            ? current.toFixed(decimals)
            : Math.round(current).toLocaleString('en-US');
        setVal(`${prefix}${formatted}${suffix}`);
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, reducedMotion, target, decimals, suffix, prefix, durationMs, finalText]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {val}
    </span>
  );
}
