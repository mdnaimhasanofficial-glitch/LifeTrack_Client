import { useCallback, useEffect, useState } from 'react';
import { Dumbbell, Users } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from '../../components/common/PageState.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchInput from '../../components/common/SearchInput.jsx';
import TrainerUserExercisesModal from '../../components/trainer/TrainerUserExercisesModal.jsx';
import useDebouncedValue from '../../hooks/useDebouncedValue.js';
import { formatDate } from '../../utils/format.js';

export default function AssignedUsers() {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/trainer/users', {
        params: { search: debouncedSearch || undefined, page, limit: 10 },
      });
      const result = response.data.data;
      setUsers(result.users || []);
      setPagination(result.pagination || null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load your assigned users.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const total = pagination?.total ?? users.length;

  return (
    <>
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">Assigned Users</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              View basic profiles and exercise records for users assigned to you. Water and sleep
              logs are private and not shown.
            </p>
          </div>
          <p className="shrink-0 font-body text-body-sm tabular-nums text-light-on-surface-muted">
            {total} {total === 1 ? 'user' : 'users'}
          </p>
        </div>

        <div className="max-w-md">
          <SearchInput
            id="assigned-users-search"
            value={searchInput}
            onChange={handleSearchChange}
            placeholder="Search by name or email"
            label="Search assigned users"
          />
        </div>
      </section>

      {loading ? (
        <PageLoader label="Loading assigned users..." />
      ) : error ? (
        <ErrorState title="Assigned users unavailable" message={error} onRetry={loadUsers} />
      ) : users.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={Users}
            title={debouncedSearch ? 'No matching users' : 'No assigned users yet'}
            message={
              debouncedSearch
                ? 'Try a different name or email search.'
                : 'An administrator will assign users to you when available.'
            }
            action={
              debouncedSearch ? (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  className="btn-secondary"
                >
                  Clear search
                </button>
              ) : null
            }
          />
        </section>
      ) : (
        <>
          <section className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="px-5">
                    <th scope="col" className="table-head py-3 pl-5">User</th>
                    <th scope="col" className="table-head">Assigned since</th>
                    <th scope="col" className="table-head">Active plans</th>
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
                      <td className="table-cell whitespace-nowrap text-body-sm tabular-nums text-light-on-surface-variant">
                        {formatDate(user.assignedAt)}
                      </td>
                      <td className="table-cell">
                        <span className={user.activeWorkoutPlans > 0 ? 'badge-success' : 'badge-neutral'}>
                          {user.activeWorkoutPlans} active
                        </span>
                      </td>
                      <td className="table-cell !pr-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          className="btn-secondary !px-3 !py-1.5"
                        >
                          <Dumbbell className="h-4 w-4" aria-hidden="true" />
                          View exercises
                        </button>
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

      <TrainerUserExercisesModal
        open={Boolean(selectedUser)}
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </>
  );
}
