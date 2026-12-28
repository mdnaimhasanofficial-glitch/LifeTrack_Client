import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { ErrorAlert } from '../common/PageState.jsx';
import api, { getApiErrorMessage } from '../../services/api.js';

/**
 * Admin dialog for assigning a trainer to a user. Selecting a user who already
 * has a trainer replaces the current assignment while keeping its history.
 */
export default function AssignmentFormModal({
  open,
  users = [],
  trainers = [],
  optionsLoading = false,
  optionsError = '',
  onRetryOptions,
  onClose,
  onSaved,
}) {
  const [userId, setUserId] = useState('');
  const [trainerId, setTrainerId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setUserId('');
    setTrainerId('');
    setError('');
    setSubmitting(false);
  }, [open]);

  const selectedUser = users.find((user) => user.id === userId) || null;
  const currentTrainer = selectedUser?.assignedTrainer || null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!userId) {
      setError('Choose the user who should receive a trainer.');
      return;
    }

    if (!trainerId) {
      setError('Choose the trainer to assign.');
      return;
    }

    if (currentTrainer && currentTrainer.id === trainerId) {
      setError('This trainer is already assigned to the selected user.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/trainer-assignments', { user: userId, trainer: trainerId });
      const result = response.data.data;
      onSaved(result);
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, 'Could not save the trainer assignment. Please try again.')
      );
      setSubmitting(false);
    }
  };

  const unavailable = optionsLoading || Boolean(optionsError);

  return (
    <Modal
      open={open}
      title={currentTrainer ? 'Change Assigned Trainer' : 'Assign Trainer'}
      description="Each user can have one active trainer at a time. Previous assignments stay in history as inactive."
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      {error ? <ErrorAlert message={error} className="mb-4" /> : null}
      {optionsError ? (
        <ErrorAlert message={optionsError} onRetry={onRetryOptions} className="mb-4" />
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1">
          <span className="field-label">User</span>
          <select
            value={userId}
            onChange={(event) => {
              setUserId(event.target.value);
              setTrainerId('');
              setError('');
            }}
            disabled={unavailable || submitting}
            className="select-base"
            required
          >
            <option value="">{optionsLoading ? 'Loading users...' : 'Select an active user'}</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
                {user.assignedTrainer ? ` — current: ${user.assignedTrainer.name}` : ' — unassigned'}
              </option>
            ))}
          </select>
          {!optionsLoading && !optionsError && users.length === 0 ? (
            <span className="font-body text-body-sm text-light-on-surface-muted">
              There are no active users available to assign.
            </span>
          ) : null}
        </label>

        {currentTrainer ? (
          <div className="rounded-sm bg-light-surface-subtle p-3 font-body text-body-sm text-light-on-surface-variant">
            <strong className="font-label text-label-lg text-light-on-surface">
              {selectedUser.name}
            </strong>{' '}
            is currently assigned to <strong>{currentTrainer.name}</strong>. Choosing a different
            trainer will deactivate the current assignment and create a new active one.
          </div>
        ) : null}

        <label className="flex flex-col gap-1">
          <span className="field-label">Trainer</span>
          <select
            value={trainerId}
            onChange={(event) => {
              setTrainerId(event.target.value);
              setError('');
            }}
            disabled={unavailable || submitting}
            className="select-base"
            required
          >
            <option value="">
              {optionsLoading ? 'Loading trainers...' : 'Select an active trainer'}
            </option>
            {trainers.map((trainer) => (
              <option key={trainer.id} value={trainer.id}>
                {trainer.name} ({trainer.email})
              </option>
            ))}
          </select>
          {!optionsLoading && !optionsError && trainers.length === 0 ? (
            <span className="font-body text-body-sm text-light-on-surface-muted">
              There are no active trainers available. Create or activate a trainer first.
            </span>
          ) : null}
        </label>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || unavailable || users.length === 0 || trainers.length === 0}
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {submitting ? 'Saving...' : currentTrainer ? 'Change Trainer' : 'Assign Trainer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
