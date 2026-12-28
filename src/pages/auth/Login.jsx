import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import Brand from '../../components/common/Brand.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { canAccessPath } from '../../routes/navigation.js';
import { getApiErrorMessage } from '../../services/api.js';
import { getRoleHomePath, normalizeRole } from '../../utils/roles.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();

    if (!EMAIL_PATTERN.test(trimmedEmail) || !password) {
      setError('Please enter a valid email and password.');
      return;
    }

    setSubmitting(true);

    try {
      const authenticatedUser = await login({ email: trimmedEmail, password });
      const role = normalizeRole(authenticatedUser);
      const from = location.state?.from;
      const canReturnTo = from?.pathname && canAccessPath(role, from.pathname);
      const destination = canReturnTo
        ? `${from.pathname}${from.search || ''}`
        : getRoleHomePath(role);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Login failed. Please check your credentials.'));
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-light-surface px-4 py-8">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Brand className="px-1" />
          <p className="font-body text-body-md text-light-on-surface-variant">
            Sign in to track your health, workouts, and coaching.
          </p>
        </div>

        <section className="card flex flex-col gap-6 p-6 md:p-8" aria-labelledby="login-heading">
          <div className="flex flex-col gap-1">
            <h1 id="login-heading" className="font-headline text-headline-md text-light-on-surface">
              Welcome back
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Enter your email and password to continue.
            </p>
          </div>

          {error ? (
            <div className="alert-error" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm">{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-1">
              <span className="field-label">Email</span>
              <div className="relative flex items-center">
                <Mail
                  className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-muted"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="input-base pl-10"
                  required
                  autoFocus
                />
              </div>
            </label>

            <label className="flex flex-col gap-1">
              <span className="field-label">Password</span>
              <div className="relative flex items-center">
                <Lock
                  className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-muted"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="input-base pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 rounded-sm text-light-on-surface-muted hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            <button type="submit" className="btn-primary mt-1 w-full" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="border-t border-light-outline pt-4 text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="ml-1 font-label text-label-lg text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
              >
                Register
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
