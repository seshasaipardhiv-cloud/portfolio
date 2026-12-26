import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FloatingBeamInput } from '../motion/inputs/MotionInputs';
import { MagneticButton } from '../motion/buttons/MagneticButton';
import { PROFILE } from '../data/portfolio';

/**
 * Contact form implementing :user-invalid deferred validation, dynamic aria-invalid /
 * aria-describedby error linking, and a single polite live region announcer.
 */
export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const announcerRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const flagged = new WeakSet<Element>();
    const announced = new WeakSet<Element>();
    let timer: number | undefined;

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const syncAria = (el: EventTarget | null, shouldAnnounce = false) => {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
      let isInvalid = false;
      try {
        isInvalid = el.matches(':user-invalid');
      } catch {
        isInvalid = el.classList.contains('user-invalid-fallback');
      }

      if (isInvalid) {
        if (shouldAnnounce && !announced.has(el) && el.dataset.error) {
          const errEl = document.getElementById(el.dataset.error);
          if (errEl && announcerRef.current) {
            clearTimeout(timer);
            announcerRef.current.textContent = '';
            timer = window.setTimeout(() => {
              if (announcerRef.current) {
                announcerRef.current.textContent = errEl.textContent?.trim() || '';
              }
            }, 450);
          }
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
      }
    };

    form.querySelectorAll('input, textarea').forEach((el) => el.setAttribute('aria-invalid', 'false'));

    const onBlur = (e: Event) => syncAria(e.target, true);
    const onInput = (e: Event) => syncAria(e.target, false);
    const onInvalid = (e: Event) => {
      if (e.target instanceof Element) announced.add(e.target);
      syncAria(e.target, false);
    };

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('invalid', onInvalid, true);

    return () => {
      clearTimeout(timer);
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    e.currentTarget.querySelectorAll('input, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });
  };

  return (
    <form ref={formRef} className="pf-form" onSubmit={handleSubmit}>
      <div ref={announcerRef} aria-live="polite" className="visually-hidden" />

      <div className="pf-field">
        <FloatingBeamInput
          label="Your name"
          name="name"
          type="text"
          required
          minLength={2}
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setSubmitted(false);
            setName(e.target.value);
          }}
          data-error="contact-name-error"
        />
        <div id="contact-name-error" className="pf-error-msg">
          <span role="img" aria-label="Error">!</span> Please enter at least 2 characters for your name.
        </div>
      </div>

      <div className="pf-field">
        <span id="contact-email-hint" className="pf-hint">
          Format: you@example.com
        </span>
        <FloatingBeamInput
          label="Email address"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setSubmitted(false);
            setEmail(e.target.value);
          }}
          aria-describedby="contact-email-hint"
          data-error="contact-email-error"
        />
        <div id="contact-email-error" className="pf-error-msg">
          <span role="img" aria-label="Error">!</span> Enter a valid email address like you@example.com.
        </div>
      </div>

      <div className="pf-field pf-textarea-wrap">
        <label htmlFor="contact-message" className="pf-field-label">
          Project details
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          className="pf-textarea"
          placeholder="Tell me about what you're building, timeline, or idea..."
          value={message}
          onChange={(e) => {
            setSubmitted(false);
            setMessage(e.target.value);
          }}
          data-error="contact-msg-error"
        />
        <div id="contact-msg-error" className="pf-error-msg">
          <span role="img" aria-label="Error">!</span> Share a short note (at least 10 characters).
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginTop: 4 }}>
        <MagneticButton type="submit">Send inquiry</MagneticButton>
        <a
          href={`mailto:${PROFILE.email}`}
          className="cml-focusable"
          style={{ fontSize: 13, color: 'var(--pf-muted)', textDecoration: 'underline', textUnderlineOffset: 4 }}
        >
          Or email {PROFILE.email}
        </a>
      </div>

      {submitted && (
        <div role="status" className="pf-form-success">
          Inquiry validated locally. Connect your preferred form endpoint (e.g. Formspree, Resend, or an API route) in <code>src/components/ContactForm.tsx</code> to deliver emails.
        </div>
      )}
    </form>
  );
}
