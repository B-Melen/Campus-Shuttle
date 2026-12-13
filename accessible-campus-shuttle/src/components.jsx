import { useEffect, useRef } from 'react';
import { useApp } from './AppContext.jsx';
import { NEED_LABELS } from './data/mockData.js';

// Heading that receives focus when a screen opens, so screen readers
// announce the new screen (focus management, WCAG 2.4.3).
export function ScreenTitle({ children }) {
  const ref = useRef(null);
  const { screenKey } = useApp();
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [screenKey]);
  return <h1 ref={ref} tabIndex={-1} className="screen-title">{children}</h1>;
}

export function Button({ variant = 'primary', children, ...rest }) {
  return <button type="button" className={`btn btn-${variant}`} {...rest}>{children}</button>;
}

export function NeedsChips({ editable = true }) {
  const { needs, go } = useApp();
  const list = Object.keys(NEED_LABELS).filter((k) => needs[k]);
  return (
    <section className="needs" aria-label="Your saved needs, applied to every booking">
      {list.length === 0 && <span className="muted">No saved needs</span>}
      {list.map((k) => <span key={k} className="chip">{NEED_LABELS[k]}</span>)}
      {editable && <button type="button" className="link" onClick={() => go('needs')}>Edit needs</button>}
    </section>
  );
}

// Text tags always carry words, never colour alone (WCAG 1.4.1).
export function Tag({ kind, children }) {
  const icon = kind === 'ok' ? '✓' : kind === 'bad' ? '✕' : '!';
  return <span className={`tag tag-${kind}`}><span aria-hidden="true">{icon} </span>{children}</span>;
}

export function Steps({ items, current, label }) {
  return (
    <ol className="steps" aria-label={label}>
      {items.map((t, i) => {
        const state = i < current ? 'done' : i === current ? 'now' : 'todo';
        const sr = state === 'done' ? 'Done: ' : state === 'now' ? 'In progress: ' : 'Next: ';
        return (
          <li key={t} className={`step step-${state}`}>
            <span className="dot" aria-hidden="true">{state === 'done' ? '✓' : ''}</span>
            <span><span className="sr-only">{sr}</span>{t}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Hero({ kind = 'info', title, children, role }) {
  return (
    <div className={`hero hero-${kind}`} role={role}>
      {title && <p className="hero-title">{title}</p>}
      {children}
    </div>
  );
}

export function Spinner({ label }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function Dialog({ title, body, confirmLabel, cancelLabel, onConfirm, onCancel, danger }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onCancel]);
  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-b">
        <h2 id="dlg-t" ref={ref} tabIndex={-1}>{title}</h2>
        <p id="dlg-b">{body}</p>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
        <Button variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
      </div>
    </div>
  );
}
