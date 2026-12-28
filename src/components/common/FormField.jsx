/**
 * Accessible label wrapper for form controls.
 */
export default function FormField({ label, htmlFor, hint, error, required = false, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {required ? <span className="ml-0.5 text-error" aria-hidden="true">*</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p className="font-body text-body-sm text-light-on-surface-muted">{hint}</p>
      ) : null}
      {error ? (
        <p className="font-body text-body-sm text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
