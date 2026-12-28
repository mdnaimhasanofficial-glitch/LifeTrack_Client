import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import Brand from '../../components/common/Brand.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { getApiErrorMessage } from '../../services/api.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setError('Full name must be between 2 and 60 characters.');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password.length > 72) {
      setError('Password must be at most 72 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await register({ name: trimmedName, email: trimmedEmail, password });
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not create your account. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-light-surface px-4 py-8">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Brand className="px-1" />
          <p className="font-body text-body-md text-light-on-surface-variant">
            Create your personal lifestyle tracking account.
          </p>
        </div>

        <section className="card flex flex-col gap-6 p-6 md:p-8" aria-labelledby="register-heading">
          <div className="flex flex-col gap-1">
            <h1 id="register-heading" className="font-headline text-headline-md text-light-on-surface">
              Create Account
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Start logging your water, workouts, and sleep.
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
              <span className="field-label">Full name</span>
              <div className="relative flex items-center">
                <User
                  className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-muted"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Alex Rivera"
                  autoComplete="name"
                  className="input-base pl-10"
                  maxLength={60}
                  required
                  autoFocus
                />
              </div>
            </label>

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
                  placeholder="alex@lifetrack.app"
                  autoComplete="email"
                  className="input-base pl-10"
                  required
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
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  className="input-base pl-10"
                  required
                />
              </div>
            </label>

            <label className="flex flex-col gap-1">
              <span className="field-label">Confirm password</span>
              <div className="relative flex items-center">
                <ShieldCheck
                  className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-muted"
                  aria-hidden="true"
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className="input-base pl-10"
                  required
                />
              </div>
            </label>

            <button type="submit" className="btn-primary mt-1 w-full" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="border-t border-light-outline pt-4 text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Already have an account?{' '}
              <Link
                to="/login"
                className="ml-1 font-label text-label-lg text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
              >
                Login
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
