import { AlertCircle, AlertTriangle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div
      className="flex min-h-[320px] flex-col items-center justify-center gap-3 py-12 text-center"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-6 w-6 animate-spin text-soft-green" aria-hidden="true" />
      <p className="font-body text-body-md text-light-on-surface-muted">{label}</p>
    </div>
  );
}

export function FullPageLoader({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-light-surface px-4">
      <PageLoader label={label} />
    </div>
  );
}

export function ErrorAlert({ message, onRetry, retryLabel = 'Try again', className = '' }) {
  if (!message) {
    return null;
  }

  return (
    <div className={`alert-error ${className}`} role="alert">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
        <p className="font-body text-body-sm">{message}</p>
        {onRetry ? (
          <button type="button" onClick={onRetry} className="btn-ghost !px-2 !py-1">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {retryLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry, title = 'Could not load this page' }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-on-error-container">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <h2 className="font-title text-title-md text-light-on-surface">{title}</h2>
        <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
          {message || 'An unexpected error occurred.'}
        </p>
      </div>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn-secondary mt-1">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
      {Icon ? (
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-light-surface-subtle text-light-on-surface-muted">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      ) : null}
      {title ? <p className="font-title text-title-md text-light-on-surface">{title}</p> : null}
      {message ? (
        <p className="max-w-md font-body text-body-md text-light-on-surface-variant">{message}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function InlineSuccess({ message }) {
  if (!message) {
    return null;
  }

  return (
    <div className="alert-success" role="status">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="font-body text-body-sm">{message}</p>
    </div>
  );
}
