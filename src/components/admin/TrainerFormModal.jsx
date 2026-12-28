import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { ErrorAlert } from '../common/PageState.jsx';
import api, { getApiErrorMessage } from '../../services/api.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Admin dialog for creating a trainer account or updating an existing one.
 */
export default function TrainerFormModal({ open, mode = 'create', initialTrainer = null, onClose, onSaved }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEdit = mode === 'edit' && Boolean(initialTrainer?.id);

  useEffect(() => {
    if (!open) {
      return;
    }

    setName(initialTrainer?.name || '');
    setEmail(initialTrainer?.email || '');
    setPassword('');
    setError('');
    setSubmitting(false);
  }, [open, initialTrainer]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setError('Name must be between 2 and 60 characters long.');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please provide a valid email address.');
      return;
    }

    if (!isEdit && !password) {
      setError('Password is required to create a trainer account.');
      return;
    }

    if (password && (password.length < 8 || password.length > 72)) {
      setError('Password must be between 8 and 72 characters long.');
      return;
    }

    const payload = { name: trimmedName, email: trimmedEmail };

    if (password) {
      payload.password = password;
    }

    setSubmitting(true);

    try {
      const response = isEdit
        ? await api.patch(`/admin/trainers/${initialTrainer.id}`, payload)
        : await api.post('/admin/trainers', payload);
      onSaved(response.data.data.trainer, mode);
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          isEdit ? 'Could not update the trainer account.' : 'Could not create the trainer account.'
        )
      );
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit Trainer' : 'Create Trainer Account'}
      description={
        isEdit
          ? 'Update this trainer’s name, email, or password.'
          : 'Only administrators can create trainer accounts.'
      }
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      {error ? <ErrorAlert message={error} className="mb-4" /> : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1">
          <span className="field-label">Full name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
            maxLength={60}
            placeholder="e.g. Jordan Lee"
            className="input-base"
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="field-label">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="off"
            placeholder="trainer@example.com"
            className="input-base"
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="field-label">{isEdit ? 'New password (optional)' : 'Password'}</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            placeholder={isEdit ? 'Leave blank to keep current password' : 'At least 8 characters'}
            minLength={isEdit ? undefined : 8}
            maxLength={72}
            className="input-base"
            required={!isEdit}
          />
          <span className="font-body text-body-sm text-light-on-surface-muted">
            {isEdit
              ? 'Only enter a password if you want to change the current one.'
              : 'Must be 8 to 72 characters long.'}
          </span>
        </label>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Trainer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
