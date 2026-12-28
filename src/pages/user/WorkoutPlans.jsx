import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Dumbbell,
  Eye,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import {
  EmptyState,
  ErrorAlert,
  ErrorState,
  InlineSuccess,
  PageLoader,
} from '../../components/common/PageState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import WorkoutPlanDetailsModal from '../../components/common/WorkoutPlanDetailsModal.jsx';
import { formatDate } from '../../utils/format.js';

export default function WorkoutPlans() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [plans, setPlans] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [planToComplete, setPlanToComplete] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState('');

  const loadPlans = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError('');
      }

      try {
        const response = await api.get('/workout-plans', {
          params: { status: status || undefined, page, limit: 9 },
        });
        const result = response.data.data;
        setPlans(result.plans || []);
        setPagination(result.pagination || null);
        setError('');
      } catch (requestError) {
        if (!silent) {
          setError(getApiErrorMessage(requestError, 'Could not load your workout plans.'));
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [status, page]
  );

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const completePlan = async () => {
    if (!planToComplete) {
      return;
    }

    setCompleting(true);
    setCompleteError('');

    try {
      const response = await api.patch(`/workout-plans/${planToComplete.id}/complete`);
      const updatedPlan = response.data.data.plan;
      setPlanToComplete(null);
      setSuccess(`"${updatedPlan.title}" marked as completed.`);
      if (selectedPlan?.id === updatedPlan.id) {
        setSelectedPlan(updatedPlan);
      }
      await loadPlans(true);
    } catch (requestError) {
      setCompleteError(
        getApiErrorMessage(requestError, 'Could not mark this workout plan as completed.')
      );
      setPlanToComplete(null);
    } finally {
      setCompleting(false);
    }
  };

  const activeCount = pagination?.total ?? plans.length;

  return (
    <>
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Workout plans assigned to you by your trainer or an administrator.
            </p>
            <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
              {activeCount} {activeCount === 1 ? 'plan' : 'plans'}
              {status ? ` · ${status === 'active' ? 'Active' : 'Completed'}` : ''}
            </p>
          </div>
          <label className="flex items-center gap-2" htmlFor="plans-status-filter">
            <span className="font-label text-label-md whitespace-nowrap text-light-on-surface-variant">
              Status
            </span>
            <select
              id="plans-status-filter"
              value={status}
              onChange={handleStatusChange}
              className="select-base !w-auto !py-1.5"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        </div>

        <InlineSuccess message={success} />
        <ErrorAlert message={completeError} />
      </section>

      {loading ? (
        <PageLoader label="Loading your workout plans..." />
      ) : error ? (
        <ErrorState
          title="Workout plans unavailable"
          message={error}
          onRetry={() => loadPlans()}
        />
      ) : plans.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={ClipboardList}
            title="No workout plans yet"
            message={
              status
                ? 'No plans match this status filter. Try another filter.'
                : 'When your trainer or an administrator assigns a plan, it will appear here.'
            }
          />
        </section>
      ) : (
        <>
          <section
            aria-label="Assigned workout plans"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {plans.map((plan) => (
              <article key={plan.id} className="card flex flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-success-container text-success">
                      <ClipboardList className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-light-on-surface">
                        {plan.title}
                      </h2>
                      <p className="font-body text-body-sm text-light-on-surface-muted">
                        {plan.createdBy?.name
                          ? `${plan.createdBy.role === 'admin' ? 'Admin' : 'Trainer'} · ${plan.createdBy.name}`
                          : 'LifeTrack team'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    value={plan.status}
                    label={plan.status === 'completed' ? 'Completed' : 'Active'}
                  />
                </div>

                {plan.description ? (
                  <p className="line-clamp-3 font-body text-body-sm text-light-on-surface-variant">
                    {plan.description}
                  </p>
                ) : null}

                <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm text-light-on-surface-variant">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <dt className="sr-only">Duration</dt>
                    <dd className="tabular-nums">{plan.duration} min</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                    <dt className="sr-only">Exercises</dt>
                    <dd>{plan.exercises.length} exercises</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    <dt className="sr-only">Updated</dt>
                    <dd className="tabular-nums">{formatDate(plan.updatedAt)}</dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className="btn-secondary flex-1"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    View Details
                  </button>
                  {plan.status === 'active' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCompleteError('');
                        setPlanToComplete(plan);
                      }}
                      className="btn-primary flex-1"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Mark Completed
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </section>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <WorkoutPlanDetailsModal
        open={Boolean(selectedPlan)}
        plan={selectedPlan}
        onClose={() => setSelectedPlan(null)}
      />

      <ConfirmDialog
        open={Boolean(planToComplete)}
        title="Mark plan as completed?"
        description={
          planToComplete
            ? `"${planToComplete.title}" will be moved to your completed plans. This cannot be undone from your account.`
            : ''
        }
        confirmLabel="Mark Completed"
        tone="primary"
        loading={completing}
        onConfirm={completePlan}
        onClose={() => {
          if (!completing) {
            setPlanToComplete(null);
          }
        }}
      />
    </>
  );
}
