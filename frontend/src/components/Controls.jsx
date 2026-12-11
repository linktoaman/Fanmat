import { useId, useRef } from 'react';

export function Button({ children, variant = 'primary', type = 'button', ...props }) {
  return (
    <button {...props} type={type} className={`button button--${variant}`}>
      {children}
    </button>
  );
}

export function Card({ children, className = '', ...props }) {
  return <section {...props} className={`card ${className}`.trim()}>{children}</section>;
}

export function StatusChip({ children, tone = 'neutral' }) {
  return <span className={`status-chip status-chip--${tone}`}>{children}</span>;
}

export function ThemeToggle({ checked, onChange }) {
  return (
    <label className="theme-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      Dark mode
    </label>
  );
}

export function TextField({
  label,
  hint,
  error,
  id,
  multiline = false,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const descriptions = [describedBy, hint && hintId, error && errorId].filter(Boolean).join(' ');
  const Field = multiline ? 'textarea' : 'input';

  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      {hint && <p id={hintId} className="field__hint">{hint}</p>}
      <Field
        {...props}
        className="field__control"
        id={fieldId}
        aria-describedby={descriptions || undefined}
        aria-invalid={error ? true : invalid}
      />
      {error && <p id={errorId} className="field__error">{error}</p>}
    </div>
  );
}

export function HelpDialog({ title, children, triggerLabel = 'Help' }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  return (
    <>
      <Button variant="secondary" onClick={() => dialogRef.current.showModal()}>
        {triggerLabel}
      </Button>
      <dialog ref={dialogRef} className="help-dialog" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        <div className="help-dialog__body">{children}</div>
        <form method="dialog">
          <Button type="submit">Close</Button>
        </form>
      </dialog>
    </>
  );
}
