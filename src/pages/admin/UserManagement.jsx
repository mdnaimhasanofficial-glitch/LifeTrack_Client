import { useCallback, useEffect, useState } from 'react';
import { Eye, UserCheck, Users, UserX } from 'lucide-react';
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
import UserDetailsModal from '../../components/admin/UserDetailsModal.jsx';
import useDebouncedValue from '../../hooks/useDebouncedValue.js';
import { formatDate } from '../../utils/format.js';

export default function UserManagement() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const [detailsUserId, setDetailsUserId] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusSaving, setStatusSaving] = useState(false);

  const loadUsers = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError('');
      }

      try {
        const response = await api.get('/admin/users', {
          params: {
            search: debouncedSearch || undefined,
            status: statusFilter || undefined,
            page,
            limit: 10,
          },
        });
        const result = response.data.data;
        setUsers(result.users || []);
        setPagination(result.pagination || null);
        if (silent) {
          setActionError('');
        }
      } catch (requestError) {
        const message = getApiErrorMessage(requestError, 'Could not load users.');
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
    loadUsers();
  }, [loadUsers]);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const confirmStatusChange = async () => {
    if (!statusTarget) {
      return;
    }

    const nextActive = !statusTarget.isActive;
    setStatusSaving(true);
    setActionError('');

    try {
      await api.patch(`/admin/users/${statusTarget.id}/status`, { isActive: nextActive });
      setSuccess(
        nextActive
          ? `${statusTarget.name}'s account has been activated.`
          : `${statusTarget.name}'s account has been deactivated.`
      );
      setStatusTarget(null);

      if (users.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadUsers(true);
      }
    } catch (requestError) {
      setActionError(
        getApiErrorMessage(requestError, 'Could not update this account status.')
      );
      setStatusTarget(null);
    } finally {
      setStatusSaving(false);
    }
  };

  const total = pagination?.total ?? users.length;
  const hasFilters = Boolean(debouncedSearch || statusFilter);

  return (
    <>
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">User Management</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Search registered users, view basic account details, and control access.
            </p>
          </div>
          <p className="shrink-0 font-body text-body-sm tabular-nums text-light-on-surface-muted">
            {total} {total === 1 ? 'user' : 'users'}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full sm:max-w-md">
            <SearchInput
              id="admin-users-search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search by name or email"
              label="Search users"
            />
          </div>
          <label className="flex flex-col gap-1 sm:w-44" htmlFor="admin-users-status">
            <span className="field-label">Status</span>
            <select
              id="admin-users-status"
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
        <PageLoader label="Loading users..." />
      ) : error ? (
        <ErrorState title="Users unavailable" message={error} onRetry={() => loadUsers()} />
      ) : users.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={Users}
            title={hasFilters ? 'No matching users' : 'No users yet'}
            message={
              hasFilters
                ? 'Try a different search term or status filter.'
                : 'Registered users will appear here.'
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
                    <th scope="col" className="table-head py-3 pl-5">User</th>
                    <th scope="col" className="table-head">Assigned trainer</th>
                    <th scope="col" className="table-head">Joined</th>
                    <th scope="col" className="table-head">Status</th>
                    <th scope="col" className="table-head !pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="table-cell py-3 pl-5">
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
                      <td className="table-cell pr-3">
                        {user.assignedTrainer ? (
                          <div>
                            <p className="font-body text-body-md text-light-on-surface">
                              {user.assignedTrainer.name}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-muted">
                              {user.assignedTrainer.email}
                            </p>
                          </div>
                        ) : (
                          <span className="badge-neutral">Unassigned</span>
                        )}
                      </td>
                      <td className="table-cell whitespace-nowrap text-body-sm tabular-nums text-light-on-surface-variant">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="table-cell">
                        <StatusBadge
                          value={user.isActive ? 'active' : 'inactive'}
                          label={user.isActive ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td className="table-cell !pr-5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailsUserId(user.id)}
                            className="btn-icon"
                            aria-label={`View details for ${user.name}`}
                            title="View account details"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActionError('');
                              setSuccess('');
                              setStatusTarget(user);
                            }}
                            className={user.isActive ? 'btn-icon-danger' : 'btn-icon'}
                            aria-label={
                              user.isActive
                                ? `Deactivate ${user.name}`
                                : `Activate ${user.name}`
                            }
                            title={user.isActive ? 'Deactivate account' : 'Activate account'}
                          >
                            {user.isActive ? (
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

      <UserDetailsModal
        open={Boolean(detailsUserId)}
        userId={detailsUserId}
        onClose={() => setDetailsUserId(null)}
        onChanged={() => loadUsers(true)}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={statusTarget?.isActive ? 'Deactivate user account?' : 'Activate user account?'}
        description={
          statusTarget
            ? statusTarget.isActive
              ? `${statusTarget.name} will no longer be able to log in. Their active trainer assignment will also be deactivated.`
              : `${statusTarget.name} will be able to log in and use LifeTrack again.`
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
