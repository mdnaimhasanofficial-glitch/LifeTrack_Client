import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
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
import SearchInput from '../../components/common/SearchInput.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import WorkoutPlanDetailsModal from '../../components/common/WorkoutPlanDetailsModal.jsx';
import WorkoutPlanFormModal from '../../components/common/WorkoutPlanFormModal.jsx';
import useDebouncedValue from '../../hooks/useDebouncedValue.js';
import { formatDate } from '../../utils/format.js';

export default function TrainerWorkoutPlans() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [plans, setPlans] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState('');

  const [formState, setFormState] = useState({ open: false, mode: 'create', plan: null });
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [planToDelete, setPlanToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPlans = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError('');
      }

      try {
        const response = await api.get('/workout-plans', {
          params: {
            search: debouncedSearch || undefined,
            status: status || undefined,
            page,
            limit: 10,
          },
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
    [debouncedSearch, status, page]
  );

  const loadAssignedUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError('');

    try {
      const response = await api.get('/trainer/users', { params: { limit: 100 } });
      setUsers(response.data.data.users || []);
    } catch (requestError) {
      setUsersError(
        getApiErrorMessage(requestError, 'Could not load your assigned users for plan assignment.')
      );
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    loadAssignedUsers();
  }, [loadAssignedUsers]);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const openCreateModal = () => {
    setActionError('');
    setSuccess('');
    setFormState({ open: true, mode: 'create', plan: null });
  };

  const openEditModal = (plan) => {
    setActionError('');
    setSuccess('');
    setFormState({ open: true, mode: 'edit', plan });
  };

  const handleSaved = async (plan, mode) => {
    setFormState({ open: false, mode: 'create', plan: null });
    setSuccess(
      mode === 'edit' ? 'Workout plan updated successfully.' : 'Workout plan created successfully.'
    );

    if (mode === 'create' && page !== 1) {
      setPage(1);
    } else {
      await loadPlans(true);
    }
  };

  const confirmDelete = async () => {
    if (!planToDelete) {
      return;
    }

    setDeleting(true);
    setActionError('');

    try {
      await api.delete(`/workout-plans/${planToDelete.id}`);
      setPlanToDelete(null);
      setSuccess('Workout plan deleted successfully.');

      if (plans.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadPlans(true);
      }
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Could not delete this workout plan.'));
      setPlanToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const canCreate = !usersLoading && users.length > 0;

  return (
    <>
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">Workout Plans</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Create and manage plans for your assigned users.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            disabled={!canCreate}
            title={
              !canCreate && !usersLoading
                ? 'Assign at least one active user before creating a plan'
                : undefined
            }
            className="btn-primary shrink-0 self-start lg:self-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Plan
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full sm:max-w-md">
            <SearchInput
              id="trainer-plans-search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search plans by title"
              label="Search workout plans"
            />
          </div>
          <label className="flex flex-col gap-1 sm:w-44" htmlFor="trainer-plans-status">
            <span className="field-label">Status</span>
            <select
              id="trainer-plans-status"
              value={status}
              onChange={handleStatusChange}
              className="select-base"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        </div>

        {usersError ? <ErrorAlert message={usersError} onRetry={loadAssignedUsers} /> : null}
        {!usersLoading && !usersError && users.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-muted">
            You do not have any active assigned users yet, so new plans cannot be created.
          </p>
        ) : null}
        <InlineSuccess message={success} />
        <ErrorAlert message={actionError} />
      </section>

      {loading ? (
        <PageLoader label="Loading workout plans..." />
      ) : error ? (
        <ErrorState title="Workout plans unavailable" message={error} onRetry={() => loadPlans()} />
      ) : plans.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={ClipboardList}
            title={
              debouncedSearch || status ? 'No matching workout plans' : 'No workout plans yet'
            }
            message={
              debouncedSearch || status
                ? 'Try changing your search or status filter.'
                : 'Create a plan for one of your assigned users to get started.'
            }
            action={
              canCreate && !debouncedSearch && !status ? (
                <button type="button" onClick={openCreateModal} className="btn-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create Plan
                </button>
              ) : null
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
                    <th scope="col" className="table-head py-3 pl-5">Plan</th>
                    <th scope="col" className="table-head">Assigned user</th>
                    <th scope="col" className="table-head">Duration</th>
                    <th scope="col" className="table-head">Status</th>
                    <th scope="col" className="table-head">Updated</th>
                    <th scope="col" className="table-head !pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((plan) => (
                    <tr key={plan.id}>
                      <td className="table-cell py-3 pl-5">
                        <p className="font-label text-label-lg text-light-on-surface">{plan.title}</p>
                        <p className="max-w-[280px] truncate font-body text-body-sm text-light-on-surface-muted">
                          {plan.exercises.length} {plan.exercises.length === 1 ? 'exercise' : 'exercises'}
                          {plan.description ? ` · ${plan.description}` : ''}
                        </p>
                      </td>
                      <td className="table-cell pr-3">
                        <p className="font-body text-body-md text-light-on-surface">
                          {plan.user?.name || '—'}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-muted">
                          {plan.user?.email || ''}
                        </p>
                      </td>
                      <td className="table-cell whitespace-nowrap tabular-nums">{plan.duration} min</td>
                      <td className="table-cell">
                        <StatusBadge
                          value={plan.status}
                          label={plan.status === 'completed' ? 'Completed' : 'Active'}
                        />
                      </td>
                      <td className="table-cell whitespace-nowrap text-body-sm tabular-nums text-light-on-surface-variant">
                        {formatDate(plan.updatedAt)}
                      </td>
                      <td className="table-cell !pr-5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedPlan(plan)}
                            className="btn-icon"
                            aria-label={`View ${plan.title}`}
                            title="View details"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(plan)}
                            className="btn-icon"
                            aria-label={`Edit ${plan.title}`}
                            title="Edit plan"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActionError('');
                              setPlanToDelete(plan);
                            }}
                            className="btn-icon-danger"
                            aria-label={`Delete ${plan.title}`}
                            title="Delete plan"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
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

      <WorkoutPlanFormModal
        open={formState.open}
        mode={formState.mode}
        initialPlan={formState.plan}
        users={users}
        onClose={() => setFormState({ open: false, mode: formState.mode, plan: formState.plan })}
        onSaved={handleSaved}
      />

      <WorkoutPlanDetailsModal
        open={Boolean(selectedPlan)}
        plan={selectedPlan}
        onClose={() => setSelectedPlan(null)}
      />

      <ConfirmDialog
        open={Boolean(planToDelete)}
        title="Delete workout plan?"
        description={
          planToDelete
            ? `"${planToDelete.title}" will be permanently removed. The user will no longer see it.`
            : ''
        }
        confirmLabel="Delete Plan"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => {
          if (!deleting) {
            setPlanToDelete(null);
          }
        }}
      />
    </>
  );
}
