import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';

/**
 * LifeTrack wordmark. `compact` matches the sidebar brand; the larger variant
 * is used on the login, register, and not-found screens.
 */
export default function Brand({ compact = false, to = '/', className = '' }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green ${className}`}
      aria-label="LifeTrack home"
    >
      <span
        className={`inline-flex items-center justify-center bg-soft-green text-light-on-primary ${
          compact ? 'h-8 w-8 rounded-sm' : 'h-10 w-10 rounded'
        }`}
      >
        <Activity className={compact ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true" />
      </span>
      <span
        className={
          compact
            ? 'font-title text-title-lg text-light-on-surface'
            : 'font-headline text-headline-lg tracking-tight text-light-on-surface'
        }
      >
        LifeTrack
      </span>
    </Link>
  );
}
