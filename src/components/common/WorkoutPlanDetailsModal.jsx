import { CheckCircle2, Clock, Loader2, User as UserIcon } from 'lucide-react';
import Modal from './Modal.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../../utils/format.js';

/**
 * Read-only workout plan detail dialog shared across roles.
 */
export default function WorkoutPlanDetailsModal({
  open,
  plan,
  onClose,
  onComplete,
  completing = false,
}) {
  if (!plan) {
    return null;
  }

  const exercises = plan.exercises || [];

  return (
    <Modal
      open={open}
      title={plan.title}
      description={plan.description || 'Workout plan details'}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            value={plan.status}
            label={plan.status === 'completed' ? 'Completed' : 'Active'}
          />
          <span className="badge-neutral inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {plan.duration} min
          </span>
          <span className="badge-neutral">{exercises.length} exercises</span>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-sm bg-light-surface-subtle p-4 sm:grid-cols-2">
          <div className="space-y-0.5">
            <dt className="font-label text-label-md text-light-on-surface-muted">Assigned user</dt>
            <dd className="flex items-center gap-1.5 font-body text-body-md text-light-on-surface">
              <UserIcon className="h-4 w-4 text-light-on-surface-muted" aria-hidden="true" />
              {plan.user?.name || '—'}
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="font-label text-label-md text-light-on-surface-muted">Created by</dt>
            <dd className="font-body text-body-md text-light-on-surface">
              {plan.createdBy?.name || '—'}{' '}
              <span className="text-light-on-surface-variant">
                ({plan.creatorRole === 'admin' ? 'Admin' : 'Trainer'})
              </span>
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="font-label text-label-md text-light-on-surface-muted">Trainer</dt>
            <dd className="font-body text-body-md text-light-on-surface">
              {plan.trainer?.name || '—'}
            </dd>
          </div>
          <div className="space-y-0.5">
            <dt className="font-label text-label-md text-light-on-surface-muted">Last updated</dt>
            <dd className="font-body text-body-md tabular-nums text-light-on-surface">
              {formatDate(plan.updatedAt)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <h3 className="font-title text-title-md text-light-on-surface">Exercises</h3>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[440px] border-collapse text-left">
              <thead>
                <tr>
                  <th scope="col" className="table-head w-10">#</th>
                  <th scope="col" className="table-head">Exercise</th>
                  <th scope="col" className="table-head">Sets</th>
                  <th scope="col" className="table-head">Reps</th>
                  <th scope="col" className="table-head !pr-0">Notes</th>
                </tr>
              </thead>
              <tbody>
                {exercises.map((exercise, index) => (
                  <tr key={`${exercise.exerciseName}-${index}`}>
                    <td className="table-cell tabular-nums text-light-on-surface-muted">
                      {index + 1}
                    </td>
                    <td className="table-cell font-medium">{exercise.exerciseName}</td>
                    <td className="table-cell tabular-nums">{exercise.sets}</td>
                    <td className="table-cell tabular-nums">{exercise.repetitions}</td>
                    <td className="table-cell !pr-0 text-light-on-surface-variant">
                      {exercise.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={completing}>
            Close
          </button>
          {onComplete && plan.status === 'active' ? (
            <button
              type="button"
              onClick={onComplete}
              className="btn-primary"
              disabled={completing}
            >
              {completing ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              {completing ? 'Marking completed...' : 'Mark as Completed'}
            </button>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
