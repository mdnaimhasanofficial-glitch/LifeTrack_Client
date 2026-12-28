import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  MessageSquare,
  UserCheck,
  UserCog,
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

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/admin/overview');
      setData(response.data.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load the admin overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (loading) {
    return <PageLoader label="Loading platform overview..." />;
  }

  if (error) {
    return (
      <ErrorState title="Overview unavailable" message={error} onRetry={loadOverview} />
    );
  }

  if (!data) {
    return null;
  }

  const { stats, recentUsers = [], recentAssignments = [] } = data;

  return (
    <>
      <section
        aria-label="Platform totals"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          helper={`${stats.activeUsers} active · ${stats.inactiveUsers} inactive`}
          icon={Users}
          tone="water"
        />
        <StatCard
          label="Trainers"
          value={stats.totalTrainers}
          helper={`${stats.activeTrainers} active · ${stats.inactiveTrainers} inactive`}
          icon={UserCog}
          tone="exercise"
        />
        <StatCard
          label="Active Assignments"
          value={stats.activeAssignments}
          helper="Trainer–user pairings"
          icon={UserCheck}
          tone="success"
        />
        <StatCard
          label="Workout Plans"
          value={stats.totalWorkoutPlans}
          helper={`${stats.activeWorkoutPlans} active · ${stats.completedWorkoutPlans} completed`}
          icon={ClipboardList}
          tone="sleep"
        />
        <StatCard
          label="Feedback Entries"
          value={stats.totalFeedback}
          helper="Notes from trainers to users"
          icon={MessageSquare}
          tone="success"
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <article className="card flex min-w-0 flex-col gap-4 p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Recent Users</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Newest user accounts on the platform
              </p>
            </div>
            <Link
              to="/admin/users"
              className="shrink-0 font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
            >
              Manage users
            </Link>
          </div>

          {recentUsers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No users yet"
              message="New registrations will appear here."
            />
          ) : (
            <div className="-mx-1 mt-auto overflow-x-auto px-1">
              <table className="w-full min-w-[420px] border-collapse text-left">
                <thead>
                  <tr>
                    <th scope="col" className="table-head">User</th>
                    <th scope="col" className="table-head">Joined</th>
                    <th scope="col" className="table-head !pr-0 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="table-cell pr-3">
                        <div className="flex items-center gap-3">
                          <Avatar user={user} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-label text-label-lg text-light-on-surface">
                              {user.name}
                            </p>
                            <p className="truncate font-body text-body-sm text-light-on-surface-muted">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell whitespace-nowrap pr-3 text-body-sm tabular-nums text-light-on-surface-variant">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="table-cell !pr-0 text-right">
                        <StatusBadge
                          value={user.isActive ? 'active' : 'inactive'}
                          label={user.isActive ? 'Active' : 'Inactive'}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="card flex min-w-0 flex-col gap-4 p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">
                Recent Assignments
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Latest trainer–user pairings and changes
              </p>
            </div>
            <Link
              to="/admin/assignments"
              className="shrink-0 font-label text-label-md text-success hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
            >
              Manage
            </Link>
          </div>

          {recentAssignments.length === 0 ? (
            <EmptyState
              icon={UserCheck}
              title="No assignments yet"
              message="Assign trainers to users from the Trainer Assignments page."
            />
          ) : (
            <ul className="mt-auto flex flex-col divide-y divide-light-outline">
              {recentAssignments.map((assignment) => (
                <li key={assignment.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 font-label text-label-lg text-light-on-surface">
                      <span className="truncate">{assignment.user?.name || 'User'}</span>
                      <span className="mx-1.5 text-light-on-surface-muted">→</span>
                      <span className="truncate">{assignment.trainer?.name || 'Trainer'}</span>
                    </p>
                    <StatusBadge
                      value={assignment.status}
                      label={assignment.status === 'active' ? 'Active' : 'Inactive'}
                    />
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-muted">
                    User: {assignment.user?.email || '—'} · Trainer: {assignment.trainer?.email || '—'}
                  </p>
                  <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
                    Assigned {formatDate(assignment.assignedAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </>
  );
}
