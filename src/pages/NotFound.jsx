import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { getRoleHomePath } from '../utils/roles.js';

export default function NotFound() {
  const { user } = useAuth();
  const destination = user ? getRoleHomePath(user) : '/login';

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-light-surface px-4 py-8">
      <section className="card flex w-full max-w-md flex-col items-center gap-4 p-8 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-soft-green-tint text-success">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md tabular-nums text-success">404 Error</span>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Page not found</h1>
          <p className="max-w-xs text-pretty font-body text-body-md text-light-on-surface-variant">
            The page you are looking for doesn&apos;t exist or has been moved.
          </p>
        </div>

        <Link to={destination} className="btn-primary mt-1">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Dashboard
        </Link>
      </section>
    </main>
  );
}
