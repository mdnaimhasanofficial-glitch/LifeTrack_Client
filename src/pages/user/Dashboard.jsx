import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Droplets,
  Dumbbell,
  Moon,
  UserRound,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import { PageLoader, ErrorState, EmptyState } from '../../components/common/PageState.jsx';
import ActivityBadge from '../../components/common/ActivityBadge.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import WeeklyBarChart from '../../components/common/WeeklyBarChart.jsx';
import { formatDate, formatDuration, formatNumber, formatTime } from '../../utils/format.js';

function OverviewCard({ label, value, helper, icon: Icon, tone }) {
  const toneClasses = {
    water: 'bg-water-container text-water',
    exercise: 'bg-exercise-container text-exercise',
    sleep: 'bg-sleep-container text-sleep',
    success: 'bg-success-container text-success',
  };

  return (
    <article className="card flex min-h-[168px] flex-col justify-between gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="font-label text-label-lg text-light-on-surface-variant">{label}</span>
        <span
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${toneClasses[tone]}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">{value}</p>
        <p className="font-body text-body-sm text-light-on-surface-muted">{helper}</p>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/dashboard');
      setData(response.data.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <PageLoader label="Loading your dashboard..." />;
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

  const { today, weekly, recent } = data;
  const { water, exercise, sleep, activities } = today;
  const sleepSummary = sleep;
  const waterProgressWidth = Math.min(100, Math.max(0, water.percentage || 0));
  const assignedTrainer = data.assignedTrainer || null;
  const activePlanCount = data.activeWorkoutPlans?.count || 0;
  const activePlans = data.activeWorkoutPlans?.plans || [];

  return (
    <>
      {/* Overview cards */}
      <section aria-label="Daily overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewCard
          label="Water Intake"
          value={`${formatNumber(water.total)} / ${formatNumber(water.goal)} ml`}
          helper={`${water.percentage}% of daily goal`}
          icon={Droplets}
          tone="water"
        />
        <OverviewCard
          label="Exercise"
          value={`${exercise.duration} min`}
          helper={`${exercise.sessions} ${exercise.sessions === 1 ? 'session' : 'sessions'} today`}
          icon={Dumbbell}
          tone="exercise"
        />
        <OverviewCard
          label="Sleep"
          value={sleepSummary ? formatDuration(sleepSummary.duration) : '—'}
          helper={
            sleepSummary
              ? `${formatTime(sleepSummary.sleepTime)} – ${formatTime(sleepSummary.wakeTime)}`
              : 'No sleep logged yet'
          }
          icon={Moon}
          tone="sleep"
        />
        <OverviewCard
          label="Daily Activities"
          value={`${activities.count} completed`}
          helper="Water, exercise & sleep logs today"
          icon={CheckCircle2}
          tone="success"
        />
      </section>

      {/* Trainer + active workout plans */}
      <section aria-label="Your coaching" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <article className="card flex flex-col gap-4 p-5 lg:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Your Trainer</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Coaching support assigned to you
              </p>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-success-container text-success">
              <UserRound className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          {assignedTrainer ? (
            <div className="mt-auto flex items-center gap-3 rounded-sm bg-light-surface-subtle p-3">
              <Avatar user={assignedTrainer} size="md" />
              <div className="min-w-0">
                <p className="truncate font-title text-title-md text-light-on-surface">
                  {assignedTrainer.name}
                </p>
                <p className="truncate font-body text-body-sm text-light-on-surface-variant">
                  {assignedTrainer.email}
                </p>
                {assignedTrainer.assignedAt ? (
                  <p className="font-body text-label-sm tabular-nums text-light-on-surface-muted">
                    Assigned {formatDate(assignedTrainer.assignedAt)}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="mt-auto">
              <EmptyState
                icon={UserRound}
                title="No trainer assigned yet"
                message="An administrator will assign a trainer to your account when one is available."
              />
            </div>
          )}
        </article>

        <article className="card flex flex-col gap-4 p-5 lg:col-span-8">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Active Workout Plans</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Plans assigned to you by your trainer or an administrator
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className={activePlanCount > 0 ? 'badge-success' : 'badge-neutral'}>
                {activePlanCount} active
              </span>
              <Link
                to="/workout-plans"
                className="font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
              >
                View all
              </Link>
            </div>
          </div>

          {activePlans.length > 0 ? (
            <ul className="mt-auto flex flex-col gap-2">
              {activePlans.map((plan) => (
                <li key={plan.id}>
                  <Link
                    to="/workout-plans"
                    className="flex items-center justify-between gap-3 rounded-sm border border-light-outline px-3 py-2.5 transition-colors hover:border-soft-green hover:bg-soft-green-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <ClipboardList
                        className="h-4 w-4 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-label text-label-lg text-light-on-surface">
                          {plan.title}
                        </span>
                        <span className="block font-body text-body-sm text-light-on-surface-muted">
                          {plan.createdBy?.name ? `From ${plan.createdBy.name} · ` : ''}
                          {plan.duration} min
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-body text-body-sm tabular-nums text-light-on-surface-muted">
                      {formatDate(plan.updatedAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-auto">
              <EmptyState
                icon={ClipboardList}
                title="No active workout plans"
                message="When a trainer or admin assigns a plan, it will show up here."
              />
            </div>
          )}
        </article>
      </section>

      {/* Today's summaries */}
      <section aria-label="Today's summaries" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="card flex min-h-[188px] flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Today&apos;s Water Intake</h2>
              <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
                {formatNumber(water.total)} / {formatNumber(water.goal)} ml
              </p>
            </div>
            <span className="font-label text-label-md tabular-nums text-success">{water.percentage}%</span>
          </div>

          <div className="mt-auto space-y-3">
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-light-surface-subtle"
              role="progressbar"
              aria-label="Daily water goal progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={waterProgressWidth}
            >
              <div
                className="h-full rounded-full bg-soft-green transition-[width] duration-150 ease-out"
                style={{ width: `${waterProgressWidth}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                {water.remaining > 0
                  ? `${formatNumber(water.remaining)} ml remaining`
                  : 'Daily hydration goal reached!'}
              </span>
              <Link
                to="/water"
                className="shrink-0 font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
              >
                Log water
              </Link>
            </div>
          </div>
        </article>

        <article className="card flex min-h-[188px] flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Today&apos;s Exercise</h2>
              <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
                {exercise.duration} min total active time
              </p>
            </div>
            <span className={exercise.sessions > 0 ? 'badge-exercise' : 'badge-neutral'}>
              {exercise.sessions > 0 ? 'On track' : 'No workouts yet'}
            </span>
          </div>

          {exercise.workouts.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {exercise.workouts.slice(0, 2).map((workout) => (
                <li key={workout.id} className="flex items-center justify-between gap-3 font-body text-body-sm">
                  <span className="truncate text-light-on-surface">
                    {workout.exerciseName}{' '}
                    <span className="text-light-on-surface-variant">({workout.exerciseType})</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-light-on-surface-variant">
                    {workout.duration} min
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-muted">
              No workouts logged today. Add one to get started.
            </p>
          )}

          <div className="mt-auto flex justify-end">
            <Link
              to="/exercise"
              className="font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
            >
              Manage workouts
            </Link>
          </div>
        </article>

        <article className="card flex min-h-[188px] flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Sleep Summary</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">Last night&apos;s rest</p>
            </div>
            <span className={sleepSummary ? 'badge-sleep' : 'badge-neutral'}>
              {sleepSummary ? formatDuration(sleepSummary.duration) : 'No logs'}
            </span>
          </div>

          {sleepSummary ? (
            <div className="grid grid-cols-2 gap-3 rounded-sm bg-light-surface-subtle px-3 py-2.5">
              <div className="space-y-0.5">
                <span className="block font-label text-label-sm text-light-on-surface-muted">Bedtime</span>
                <span className="block font-body text-body-md tabular-nums text-light-on-surface">
                  {formatTime(sleepSummary.sleepTime)}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="block font-label text-label-sm text-light-on-surface-muted">Wake-up</span>
                <span className="block font-body text-body-md tabular-nums text-light-on-surface">
                  {formatTime(sleepSummary.wakeTime)}
                </span>
              </div>
            </div>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-muted">
              No sleep logged yet. Save last night&apos;s rest to see it here.
            </p>
          )}

          <div className="mt-auto flex justify-end">
            <Link
              to="/sleep"
              className="font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
            >
              Log sleep
            </Link>
          </div>
        </article>
      </section>

      {/* Weekly activity + recent history */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <article className="card flex flex-col gap-4 p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Weekly Activity</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Active minutes per day (Mon–Sun)
              </p>
            </div>
            <span className="shrink-0 font-label text-label-md tabular-nums text-light-on-surface-variant">
              {weekly.exercise.total} min total
            </span>
          </div>
          <div className="mt-auto pt-4">
            <WeeklyBarChart days={weekly.exercise.days} variant="exercise" />
          </div>
        </article>

        <article className="card flex min-w-0 flex-col gap-4 p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Recent Activity History</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Latest logged habits across your account
              </p>
            </div>
            <Link
              to="/history"
              className="shrink-0 font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
            >
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No activity yet"
              message="Log water, a workout, or your sleep and it will appear here."
            />
          ) : (
            <div className="-mx-1 overflow-x-auto px-1">
              <table className="w-full min-w-[440px] border-collapse text-left">
                <thead>
                  <tr>
                    <th scope="col" className="table-head">Activity</th>
                    <th scope="col" className="table-head">Type</th>
                    <th scope="col" className="table-head">Date</th>
                    <th scope="col" className="table-head !pr-0 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((item) => (
                    <tr key={`${item.type}-${item.id}`}>
                      <td className="table-cell pr-3">{item.title}</td>
                      <td className="table-cell pr-3">
                        <ActivityBadge type={item.category} />
                      </td>
                      <td className="table-cell pr-3 whitespace-nowrap text-body-sm tabular-nums text-light-on-surface-muted">
                        {formatDate(item.date)}
                      </td>
                      <td className="table-cell !pr-0 text-right tabular-nums">{item.amountLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </section>
    </>
  );
}
