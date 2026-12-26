import React, { useId, useRef, useState } from 'react';
import { cx, usePrefersReducedMotion } from '../utils/motion-utils';

export interface FloatingBeamInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'placeholder'> {
  label: string;
}

/**
 * FloatingBeamInput — Original floating-label input with bottom focus beam expansion.
 */
export function FloatingBeamInput({ label, className, style, value, onFocus, onBlur, ...rest }: FloatingBeamInputProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [hasValue, setHasValue] = useState(Boolean(value));
  const active = focused || hasValue || Boolean(value);

  return (
    <div className={cx('cml-floating-input', className)} style={{ position: 'relative', paddingTop: 24, ...style }}>
      <input
        id={id}
        value={value}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          setHasValue(Boolean(e.target.value));
          onBlur?.(e);
        }}
        onChange={(e) => {
          setHasValue(Boolean(e.target.value));
          rest.onChange?.(e);
        }}
        className="cml-focusable"
        style={{
          width: '100%',
          padding: '10px 4px 10px',
          background: 'transparent',
          border: 'none',
          borderBottom: '1px solid rgba(255,255,255,0.22)',
          borderRadius: 4,
          color: 'var(--cml-text, #f3f5f8)',
          fontSize: 15,
          outlineOffset: 4,
        }}
        {...rest}
      />
      <label
        htmlFor={id}
        style={{
          position: 'absolute',
          left: 4,
          top: active ? -4 : 33,
          fontSize: active ? 12 : 14.5,
          color: focused ? 'var(--cml-accent, #5eead4)' : 'var(--cml-text-muted, #98a2b3)',
          pointerEvents: 'none',
          transition: 'top 180ms cubic-bezier(0.22, 1, 0.36, 1), font-size 180ms ease, color 180ms ease',
        }}
      >
        {label}
      </label>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 2,
          background: 'var(--cml-accent, #5eead4)',
          transform: focused ? 'scaleX(1)' : 'scaleX(0)',
          transformOrigin: '50% 50%',
          transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    </div>
  );
}

export interface OtpSpringInputProps {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  ariaLabel?: string;
}

/**
 * OtpSpringInput — Original segmented verification code input with spring focus ring & arrow nav.
 */
export function OtpSpringInput({
  length = 6,
  value,
  onChange,
  ariaLabel = 'One-time verification code',
}: OtpSpringInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const reducedMotion = usePrefersReducedMotion();

  const updateAt = (idx: number, char: string) => {
    const clean = char.replace(/\D/g, '').slice(-1);
    const chars = Array.from({ length }, (_, i) => value[i] ?? '');
    chars[idx] = clean;
    onChange(chars.join(''));
    if (clean && idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  return (
    <div role="group" aria-label={ariaLabel} style={{ display: 'inline-flex', gap: 8 }}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          value={value[i] ?? ''}
          onChange={(e) => updateAt(i, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !value[i] && i > 0) {
              inputsRef.current[i - 1]?.focus();
            } else if (e.key === 'ArrowLeft' && i > 0) {
              inputsRef.current[i - 1]?.focus();
            } else if (e.key === 'ArrowRight' && i < length - 1) {
              inputsRef.current[i + 1]?.focus();
            }
          }}
          className="cml-focusable"
          style={{
            width: 42,
            height: 48,
            borderRadius: 12,
            textAlign: 'center',
            fontSize: 18,
            fontWeight: 650,
            fontVariantNumeric: 'tabular-nums',
            color: 'var(--cml-text, #f3f5f8)',
            background: 'rgba(255,255,255,0.06)',
            border: `1px solid ${value[i] ? 'var(--cml-accent, #5eead4)' : 'rgba(255,255,255,0.16)'}`,
            transform: value[i] && !reducedMotion ? 'scale(1.04)' : 'scale(1)',
            transition: 'transform 200ms cubic-bezier(0.34, 1.45, 0.64, 1), border-color 160ms ease',
          }}
        />
      ))}
    </div>
  );
}

export interface TactileToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

/**
 * TactileToggle — Accessible switch with spring thumb translation.
 */
export function TactileToggle({ checked, onChange, label }: TactileToggleProps) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className="cml-focusable"
      onClick={() => onChange(!checked)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        background: 'transparent',
        border: 'none',
        color: 'var(--cml-text, #f3f5f8)',
        fontSize: 14,
        cursor: 'pointer',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'relative',
          width: 46,
          height: 26,
          borderRadius: 999,
          background: checked ? 'var(--cml-accent, #5eead4)' : 'rgba(255,255,255,0.16)',
          transition: 'background-color 180ms ease',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 3,
            left: 3,
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: '#0b0e14',
            transform: checked ? 'translate3d(20px, 0, 0)' : 'translate3d(0, 0, 0)',
            transition: reducedMotion ? 'none' : 'transform 260ms cubic-bezier(0.34, 1.4, 0.64, 1)',
          }}
        />
      </span>
      <span>{label}</span>
    </button>
  );
}

export interface ExpandableSearchPillProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

/**
 * ExpandableSearchPill — Original pill search input expanding smoothly on focus or value.
 */
export function ExpandableSearchPill({
  value,
  onChange,
  placeholder = 'Search effects…',
  ariaLabel = 'Search',
}: ExpandableSearchPillProps) {
  const [focused, setFocused] = useState(false);
  const open = focused || value.length > 0;
  return (
    <input
      type="search"
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={value}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(e) => onChange(e.target.value)}
      className="cml-focusable"
      style={{
        width: open ? 260 : 148,
        maxWidth: '100%',
        padding: '9px 14px',
        borderRadius: 999,
        fontSize: 13.5,
        color: 'var(--cml-text, #f3f5f8)',
        background: 'rgba(255,255,255,0.07)',
        border: `1px solid ${focused ? 'var(--cml-accent, #5eead4)' : 'rgba(255,255,255,0.16)'}`,
        transition: 'width 260ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease',
      }}
    />
  );
}

export interface MagneticRangeSliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  onChange: (value: number) => void;
}

/**
 * MagneticRangeSlider — Accessible native range slider styled with dynamic fill track.
 */
export function MagneticRangeSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  label,
  onChange,
}: MagneticRangeSliderProps) {
  const id = useId();
  const pct = ((value - min) / Math.max(1e-6, max - min)) * 100;
  return (
    <label htmlFor={id} style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--cml-text-muted, #98a2b3)' }}>
        <span>{label}</span>
        <span style={{ color: 'var(--cml-text, #f3f5f8)', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cml-focusable"
        style={{
          width: '100%',
          height: 6,
          borderRadius: 999,
          accentColor: 'var(--cml-accent, #5eead4)',
          background: `linear-gradient(90deg, var(--cml-accent, #5eead4) ${pct}%, rgba(255,255,255,0.16) ${pct}%)`,
          cursor: 'pointer',
        }}
      />
    </label>
  );
}
