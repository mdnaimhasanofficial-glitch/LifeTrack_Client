import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { ErrorAlert } from '../common/PageState.jsx';
import api, { getApiErrorMessage } from '../../services/api.js';

/**
 * Trainer dialog for sending feedback to an assigned user, optionally tied to
 * one of the trainer's own workout plans for that user.
 */
export default function FeedbackFormModal({ open, users = [], onClose, onSaved }) {
  const [userId, setUserId] = useState('');
  const [workoutPlanId, setWorkoutPlanId] = useState('');
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [plansError, setPlansError] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setUserId('');
    setWorkoutPlanId('');
    setPlans([]);
    setPlansError('');
    setMessage('');
    setError('');
    setSubmitting(false);
  }, [open]);

  useEffect(() => {
    if (!open || !userId) {
      setPlans([]);
      setPlansError('');
      return undefined;
    }

    let cancelled = false;
    setPlansLoading(true);
    setPlansError('');
    setWorkoutPlanId('');

    api
      .get('/workout-plans', { params: { userId, limit: 100 } })
      .then((response) => {
        if (!cancelled) {
          setPlans(response.data.data.plans || []);
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setPlansError(
            getApiErrorMessage(requestError, 'Could not load workout plans for this user.')
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setPlansLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, userId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!userId) {
      setError('Choose the assigned user you want to give feedback to.');
      return;
    }

    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      setError('Feedback message is required.');
      return;
    }

    if (trimmedMessage.length > 1000) {
      setError('Feedback message must be at most 1,000 characters long.');
      return;
    }

    const payload = { user: userId, message: trimmedMessage };

    if (workoutPlanId) {
      payload.workoutPlan = workoutPlanId;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/feedback', payload);
      onSaved(response.data.data.feedback);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not send your feedback.'));
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Give Feedback"
      description="Send guidance to one of your assigned users."
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      {error ? <ErrorAlert message={error} className="mb-4" /> : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1">
          <span className="field-label">Assigned user</span>
          <select
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            className="select-base"
            required
          >
            <option value="">Select a user</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="field-label">Related workout plan (optional)</span>
          <select
            value={workoutPlanId}
            onChange={(event) => setWorkoutPlanId(event.target.value)}
            disabled={!userId || plansLoading}
            className="select-base"
          >
            <option value="">
              {plansLoading ? 'Loading plans...' : 'General feedback (no specific plan)'}
            </option>
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.title} ({plan.status === 'completed' ? 'Completed' : 'Active'})
              </option>
            ))}
          </select>
          {plansError ? (
            <span className="font-body text-body-sm text-error" role="alert">
              {plansError}
            </span>
          ) : null}
        </label>

        <label className="flex flex-col gap-1">
          <span className="field-label">Message</span>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={5}
            maxLength={1000}
            placeholder="Share encouragement, form tips, or progress notes..."
            className="input-base resize-y"
            required
          />
          <span className="self-end font-body text-body-sm tabular-nums text-light-on-surface-muted">
            {message.length} / 1000
          </span>
        </label>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting || users.length === 0}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {submitting ? 'Sending...' : 'Send Feedback'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
