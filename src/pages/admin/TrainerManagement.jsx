import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, UserCheck, UserCog, UserX } from 'lucide-react';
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
import SearchInput from '../../components/common/SearchInput.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import TrainerFormModal from '../../components/admin/TrainerFormModal.jsx';
import useDebouncedValue from '../../hooks/useDebouncedValue.js';
import { formatDate } from '../../utils/format.js';

export default function TrainerManagement() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [trainers, setTrainers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const [formState, setFormState] = useState({ open: false, mode: 'create', trainer: null });
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusSaving, setStatusSaving] = useState(false);

  const loadTrainers = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError('');
      }

      try {
        const response = await api.get('/admin/trainers', {
          params: {
            search: debouncedSearch || undefined,
            status: statusFilter || undefined,
            page,
            limit: 10,
          },
        });
        const result = response.data.data;
        setTrainers(result.trainers || []);
        setPagination(result.pagination || null);
        if (silent) {
          setActionError('');
        }
      } catch (requestError) {
        const message = getApiErrorMessage(requestError, 'Could not load trainers.');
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
    [debouncedSearch, statusFilter, page]
  );

  useEffect(() => {
    loadTrainers();
  }, [loadTrainers]);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const openCreateModal = () => {
    setActionError('');
    setSuccess('');
    setFormState({ open: true, mode: 'create', trainer: null });
  };

  const handleSaved = async (trainer, mode) => {
    setFormState({ open: false, mode: 'create', trainer: null });
    setSuccess(
      mode === 'edit'
        ? `${trainer.name}'s trainer account was updated.`
        : `Trainer account for ${trainer.name} was created.`
    );

    if (mode === 'create' && page !== 1) {
      setPage(1);
    } else {
      await loadTrainers(true);
    }
  };

  const confirmStatusChange = async () => {
    if (!statusTarget) {
      return;
    }

    const nextActive = !statusTarget.isActive;
    setStatusSaving(true);
    setActionError('');

    try {
      await api.patch(`/admin/trainers/${statusTarget.id}/status`, { isActive: nextActive });
      setSuccess(
        nextActive
          ? `${statusTarget.name}'s trainer account has been activated.`
          : `${statusTarget.name}'s trainer account has been deactivated.`
      );
      setStatusTarget(null);

      if (trainers.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadTrainers(true);
      }
    } catch (requestError) {
      setActionError(
        getApiErrorMessage(requestError, 'Could not update this trainer account status.')
      );
      setStatusTarget(null);
    } finally {
      setStatusSaving(false);
    }
  };

  const total = pagination?.total ?? trainers.length;
  const hasFilters = Boolean(debouncedSearch || statusFilter);

  return (
    <>
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">Trainer Management</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Create trainer accounts, update their details, and control access to coaching.
            </p>
          </div>
          <button type="button" onClick={openCreateModal} className="btn-primary shrink-0 self-start md:self-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Trainer
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full sm:max-w-md">
            <SearchInput
              id="admin-trainers-search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search by name or email"
              label="Search trainers"
            />
          </div>
          <label className="flex flex-col gap-1 sm:w-44" htmlFor="admin-trainers-status">
            <span className="field-label">Status</span>
            <select
              id="admin-trainers-status"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="select-base"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </div>

        <InlineSuccess message={success} />
        <ErrorAlert message={actionError} />
      </section>

      {loading ? (
        <PageLoader label="Loading trainers..." />
      ) : error ? (
        <ErrorState title="Trainers unavailable" message={error} onRetry={() => loadTrainers()} />
      ) : trainers.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={UserCog}
            title={hasFilters ? 'No matching trainers' : 'No trainers yet'}
            message={
              hasFilters
                ? 'Try a different search term or status filter.'
                : 'Create the first trainer account to start assigning users.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setStatusFilter('');
                    setPage(1);
                  }}
                  className="btn-secondary"
                >
                  Clear filters
                </button>
              ) : (
                <button type="button" onClick={openCreateModal} className="btn-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create Trainer
                </button>
              )
            }
          />
        </section>
      ) : (
        <>
          <section className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr>
                    <th scope="col" className="table-head py-3 pl-5">Trainer</th>
                    <th scope="col" className="table-head">Assigned users</th>
                    <th scope="col" className="table-head">Joined</th>
                    <th scope="col" className="table-head">Status</th>
                    <th scope="col" className="table-head !pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trainers.map((trainer) => (
                    <tr key={trainer.id}>
                      <td className="table-cell py-3 pl-5">
                        <div className="flex items-center gap-3">
                          <Avatar user={trainer} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-label text-label-lg text-light-on-surface">
                              {trainer.name}
                            </p>
                            <p className="truncate font-body text-body-sm text-light-on-surface-muted">
                              {trainer.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={trainer.assignedUsersCount > 0 ? 'badge-success' : 'badge-neutral'}>
                          {trainer.assignedUsersCount}{' '}
                          {trainer.assignedUsersCount === 1 ? 'user' : 'users'}
                        </span>
                      </td>
                      <td className="table-cell whitespace-nowrap text-body-sm tabular-nums text-light-on-surface-variant">
                        {formatDate(trainer.createdAt)}
                      </td>
                      <td className="table-cell">
                        <StatusBadge
                          value={trainer.isActive ? 'active' : 'inactive'}
                          label={trainer.isActive ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td className="table-cell !pr-5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActionError('');
                              setSuccess('');
                              setFormState({ open: true, mode: 'edit', trainer });
                            }}
                            className="btn-icon"
                            aria-label={`Edit ${trainer.name}`}
                            title="Edit trainer"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActionError('');
                              setSuccess('');
                              setStatusTarget(trainer);
                            }}
                            className={trainer.isActive ? 'btn-icon-danger' : 'btn-icon'}
                            aria-label={
                              trainer.isActive
                                ? `Deactivate ${trainer.name}`
                                : `Activate ${trainer.name}`
                            }
                            title={trainer.isActive ? 'Deactivate trainer' : 'Activate trainer'}
                          >
                            {trainer.isActive ? (
                              <UserX className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <UserCheck className="h-4 w-4" aria-hidden="true" />
                            )}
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

      <TrainerFormModal
        open={formState.open}
        mode={formState.mode}
        initialTrainer={formState.trainer}
        onClose={() =>
          setFormState({ open: false, mode: formState.mode, trainer: formState.trainer })
        }
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={
          statusTarget?.isActive ? 'Deactivate trainer account?' : 'Activate trainer account?'
        }
        description={
          statusTarget
            ? statusTarget.isActive
              ? `${statusTarget.name} will no longer be able to log in, and their active trainer assignments will be deactivated.`
              : `${statusTarget.name} will be able to log in and coach assigned users again.`
            : ''
        }
        confirmLabel={statusTarget?.isActive ? 'Deactivate' : 'Activate'}
        tone={statusTarget?.isActive ? 'danger' : 'primary'}
        loading={statusSaving}
        onConfirm={confirmStatusChange}
        onClose={() => {
          if (!statusSaving) {
            setStatusTarget(null);
          }
        }}
      />
    </>
  );
}
