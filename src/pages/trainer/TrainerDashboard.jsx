import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
  MessageSquare,
  RefreshCw,
  Users,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from '../../components/common/PageState.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { formatDate } from '../../utils/format.js';

export default function TrainerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/trainer/dashboard');
      setData(response.data.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load your trainer dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <PageLoader label="Loading your trainer dashboard..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Dashboard unavailable"
        message={error}
        onRetry={loadDashboard}
      />
    );
  }

  if (!data) {
    return null;
  }

  const { stats, recentWorkoutPlans = [], recentFeedback = [], assignedUsers = [] } = data;

  return (
    <>
      <section aria-label="Trainer overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned Users"
          value={stats.assignedUsers}
          helper="Active coaching relationships"
          icon={Users}
          tone="water"
        />
        <StatCard
          label="Active Workout Plans"
          value={stats.activeWorkoutPlans}
          helper={`${stats.totalWorkoutPlans} total plans`}
          icon={ClipboardList}
          tone="exercise"
        />
        <StatCard
          label="Total Workout Plans"
          value={stats.totalWorkoutPlans}
          helper={`${stats.activeWorkoutPlans} currently active`}
          icon={RefreshCw}
          tone="success"
        />
        <StatCard
          label="Feedback Given"
          value={stats.totalFeedback}
          helper="Messages sent to your users"
          icon={MessageSquare}
          tone="sleep"
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <article className="card flex min-w-0 flex-col gap-4 p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Your Assigned Users</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                People currently assigned to your coaching
              </p>
            </div>
            <Link
              to="/trainer/users"
              className="shrink-0 font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
            >
              View all
            </Link>
          </div>

          {assignedUsers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No assigned users yet"
              message="An administrator will assign users to you when available."
            />
          ) : (
            <ul className="mt-auto flex flex-col divide-y divide-light-outline">
              {assignedUsers.map((user) => (
                <li key={user.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar user={user} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-label text-label-lg text-light-on-surface">
                      {user.name}
                    </p>
                    <p className="truncate font-body text-body-sm text-light-on-surface-muted">
                      {user.email}
                    </p>
                  </div>
                  <span className="badge-neutral shrink-0">
                    {user.activeWorkoutPlans} active {user.activeWorkoutPlans === 1 ? 'plan' : 'plans'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="card flex min-w-0 flex-col gap-4 p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Recent Workout Plans</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Your most recently updated plans
              </p>
            </div>
            <Link
              to="/trainer/workout-plans"
              className="shrink-0 font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
            >
              Manage plans
            </Link>
          </div>

          {recentWorkoutPlans.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No workout plans yet"
              message="Create a plan for one of your assigned users to get started."
            />
          ) : (
            <div className="-mx-1 mt-auto overflow-x-auto px-1">
              <table className="w-full min-w-[420px] border-collapse text-left">
                <thead>
                  <tr>
                    <th scope="col" className="table-head">Plan</th>
                    <th scope="col" className="table-head">User</th>
                    <th scope="col" className="table-head">Status</th>
                    <th scope="col" className="table-head !pr-0 text-right">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {recentWorkoutPlans.map((plan) => (
                    <tr key={plan.id}>
                      <td className="table-cell pr-3">
                        <p className="font-label text-label-lg text-light-on-surface">{plan.title}</p>
                        <p className="font-body text-body-sm text-light-on-surface-muted">
                          {plan.duration} min · {plan.exercises.length} exercises
                        </p>
                      </td>
                      <td className="table-cell pr-3 text-body-sm text-light-on-surface-variant">
                        {plan.user?.name || '—'}
                      </td>
                      <td className="table-cell pr-3">
                        <StatusBadge
                          value={plan.status}
                          label={plan.status === 'completed' ? 'Completed' : 'Active'}
                        />
                      </td>
                      <td className="table-cell !pr-0 text-right text-body-sm tabular-nums text-light-on-surface-muted">
                        {formatDate(plan.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </section>

      <section className="card flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">Recent Feedback</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Your latest notes to assigned users
            </p>
          </div>
          <Link
            to="/trainer/feedback"
            className="shrink-0 font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
          >
            View all
          </Link>
        </div>

        {recentFeedback.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No feedback given yet"
            message="Share guidance with one of your assigned users from the Feedback page."
          />
        ) : (
          <ul className="flex flex-col divide-y divide-light-outline">
            {recentFeedback.map((item) => (
              <li key={item.id} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-label-lg text-light-on-surface">
                      {item.user?.name || 'User'}
                    </span>
                    {item.workoutPlan ? (
                      <span className="badge-exercise">{item.workoutPlan.title}</span>
                    ) : null}
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-body text-body-sm tabular-nums text-light-on-surface-muted">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatDate(item.createdAt)}
                  </span>
                </div>
                <p className="line-clamp-2 font-body text-body-md text-light-on-surface-variant">
                  {item.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
