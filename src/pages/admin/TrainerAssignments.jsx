import { useCallback, useEffect, useState } from 'react';
import { Plus, UserCheck, UserX } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import {
  EmptyState,
  ErrorAlert,
  ErrorState,
  InlineSuccess,
  PageLoader,
} from '../../components/common/PageState.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import AssignmentFormModal from '../../components/admin/AssignmentFormModal.jsx';
import { formatDate } from '../../utils/format.js';

export default function TrainerAssignments() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [assignments, setAssignments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const [options, setOptions] = useState({
    users: [],
    trainers: [],
    loading: true,
    error: '',
  });
  const [formOpen, setFormOpen] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [deactivating, setDeactivating] = useState(false);

  const loadAssignments = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError('');
      }

      try {
        const response = await api.get('/trainer-assignments', {
          params: { status: statusFilter || undefined, page, limit: 10 },
        });
        const result = response.data.data;
        setAssignments(result.assignments || []);
        setPagination(result.pagination || null);
        if (silent) {
          setActionError('');
        }
      } catch (requestError) {
        const message = getApiErrorMessage(requestError, 'Could not load trainer assignments.');
        if (silent) {
          setActionError(message);
        } else {
          setError(message);
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [statusFilter, page]
  );

  const loadOptions = useCallback(async () => {
    setOptions((current) => ({ ...current, loading: true, error: '' }));

    try {
      const [usersResponse, trainersResponse] = await Promise.all([
        api.get('/admin/users', { params: { status: 'active', limit: 100 } }),
        api.get('/admin/trainers', { params: { status: 'active', limit: 100 } }),
      ]);
      setOptions({
        users: usersResponse.data.data.users || [],
        trainers: trainersResponse.data.data.trainers || [],
        loading: false,
        error: '',
      });
    } catch (requestError) {
      setOptions((current) => ({
        ...current,
        loading: false,
        error: getApiErrorMessage(
          requestError,
          'Could not load active users and trainers for assignment.'
        ),
      }));
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const handleSaved = async (result) => {
    setFormOpen(false);
    setSuccess(
      result.changed
        ? 'Trainer changed successfully. The previous assignment was deactivated and kept in history.'
        : 'Trainer assigned successfully.'
    );

    if (page !== 1) {
      setPage(1);
    } else {
      await loadAssignments(true);
    }

    loadOptions();
  };

  const confirmDeactivate = async () => {
    if (!deactivateTarget) {
      return;
    }

    setDeactivating(true);
    setActionError('');

    try {
      await api.patch(`/trainer-assignments/${deactivateTarget.id}/deactivate`);
      setSuccess(
        deactivateTarget.user?.name
          ? `Assignment for ${deactivateTarget.user.name} was deactivated.`
          : 'Trainer assignment deactivated successfully.'
      );
      setDeactivateTarget(null);

      if (assignments.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadAssignments(true);
      }

      loadOptions();
    } catch (requestError) {
      setActionError(
        getApiErrorMessage(requestError, 'Could not deactivate this trainer assignment.')
      );
      setDeactivateTarget(null);
    } finally {
      setDeactivating(false);
    }
  };

  const total = pagination?.total ?? assignments.length;

  return (
    <>
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">Trainer Assignments</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Each user has at most one active trainer. Changing a trainer keeps the previous
              assignment in history.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSuccess('');
              setActionError('');
              setFormOpen(true);
            }}
            className="btn-primary shrink-0 self-start md:self-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Assign Trainer
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <label className="flex flex-col gap-1 sm:w-44" htmlFor="assignments-status-filter">
            <span className="field-label">Status</span>
            <select
              id="assignments-status-filter"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="select-base"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
            {total} {total === 1 ? 'assignment' : 'assignments'}
          </p>
        </div>

        <InlineSuccess message={success} />
        <ErrorAlert message={actionError} />
      </section>

      {loading ? (
        <PageLoader label="Loading trainer assignments..." />
      ) : error ? (
        <ErrorState
          title="Assignments unavailable"
          message={error}
          onRetry={() => loadAssignments()}
        />
      ) : assignments.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={UserCheck}
            title={statusFilter ? 'No assignments match this filter' : 'No trainer assignments yet'}
            message={
              statusFilter
                ? 'Try a different status filter.'
                : 'Assign an active trainer to a user to get started.'
            }
            action={
              statusFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('');
                    setPage(1);
                  }}
                  className="btn-secondary"
                >
                  Clear filter
                </button>
              ) : (
                <button type="button" onClick={() => setFormOpen(true)} className="btn-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Assign Trainer
                </button>
              )
            }
          />
        </section>
      ) : (
        <>
          <section className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr>
                    <th scope="col" className="table-head py-3 pl-5">User</th>
                    <th scope="col" className="table-head">Trainer</th>
                    <th scope="col" className="table-head">Status</th>
                    <th scope="col" className="table-head">Assigned at</th>
                    <th scope="col" className="table-head !pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id}>
                      <td className="table-cell py-3 pl-5">
                        <div className="flex items-center gap-3">
                          <Avatar user={assignment.user} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-label text-label-lg text-light-on-surface">
                              {assignment.user?.name || 'Unknown user'}
                            </p>
                            <p className="truncate font-body text-body-sm text-light-on-surface-muted">
                              {assignment.user?.email || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell pr-3">
                        <div className="flex items-center gap-3">
                          <Avatar user={assignment.trainer} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-label text-label-lg text-light-on-surface">
                              {assignment.trainer?.name || 'Unknown trainer'}
                            </p>
                            <p className="truncate font-body text-body-sm text-light-on-surface-muted">
                              {assignment.trainer?.email || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <StatusBadge
                          value={assignment.status}
                          label={assignment.status === 'active' ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td className="table-cell whitespace-nowrap text-body-sm tabular-nums text-light-on-surface-variant">
                        {formatDate(assignment.assignedAt)}
                      </td>
                      <td className="table-cell !pr-5 text-right">
                        {assignment.status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActionError('');
                              setSuccess('');
                              setDeactivateTarget(assignment);
                            }}
                            className="btn-secondary !px-3 !py-1.5"
                          >
                            <UserX className="h-4 w-4" aria-hidden="true" />
                            Deactivate
                          </button>
                        ) : (
                          <span className="font-body text-body-sm text-light-on-surface-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <AssignmentFormModal
        open={formOpen}
        users={options.users}
        trainers={options.trainers}
        optionsLoading={options.loading}
        optionsError={options.error}
        onRetryOptions={loadOptions}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Deactivate trainer assignment?"
        description={
          deactivateTarget
            ? `${deactivateTarget.user?.name || 'This user'} will no longer be assigned to ${
                deactivateTarget.trainer?.name || 'this trainer'
              }. The assignment stays in history as inactive.`
            : ''
        }
        confirmLabel="Deactivate Assignment"
        loading={deactivating}
        onConfirm={confirmDeactivate}
        onClose={() => {
          if (!deactivating) {
            setDeactivateTarget(null);
          }
        }}
      />
    </>
  );
}
