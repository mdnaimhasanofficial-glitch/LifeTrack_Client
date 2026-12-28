import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, ClipboardList, MessageSquare, Plus } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import {
  EmptyState,
  ErrorAlert,
  ErrorState,
  InlineSuccess,
  PageLoader,
} from '../../components/common/PageState.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import FeedbackFormModal from '../../components/trainer/FeedbackFormModal.jsx';
import { formatDate } from '../../utils/format.js';

export default function TrainerFeedback() {
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const loadFeedback = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError('');
      }

      try {
        const response = await api.get('/feedback', { params: { page, limit: 10 } });
        const result = response.data.data;
        setFeedback(result.feedback || []);
        setPagination(result.pagination || null);
        setError('');
      } catch (requestError) {
        if (!silent) {
          setError(getApiErrorMessage(requestError, 'Could not load your feedback.'));
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [page]
  );

  const loadAssignedUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError('');

    try {
      const response = await api.get('/trainer/users', { params: { limit: 100 } });
      setUsers(response.data.data.users || []);
    } catch (requestError) {
      setUsersError(
        getApiErrorMessage(requestError, 'Could not load your assigned users.')
      );
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  useEffect(() => {
    loadAssignedUsers();
  }, [loadAssignedUsers]);

  const handleSaved = async () => {
    setFormOpen(false);
    setSuccess('Feedback sent successfully.');
    if (page !== 1) {
      setPage(1);
    } else {
      await loadFeedback(true);
    }
  };

  const canGiveFeedback = !usersLoading && users.length > 0;

  return (
    <>
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">Feedback</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Feedback is only visible to you, the receiving user, and administrators.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSuccess('');
              setFormOpen(true);
            }}
            disabled={!canGiveFeedback}
            title={
              !canGiveFeedback && !usersLoading
                ? 'Assign at least one active user before giving feedback'
                : undefined
            }
            className="btn-primary shrink-0 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Give Feedback
          </button>
        </div>

        {usersError ? <ErrorAlert message={usersError} onRetry={loadAssignedUsers} /> : null}
        {!usersLoading && !usersError && users.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-muted">
            You do not have any active assigned users yet, so feedback cannot be sent.
          </p>
        ) : null}
        <InlineSuccess message={success} />
      </section>

      {loading ? (
        <PageLoader label="Loading your feedback..." />
      ) : error ? (
        <ErrorState title="Feedback unavailable" message={error} onRetry={() => loadFeedback()} />
      ) : feedback.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={MessageSquare}
            title="No feedback given yet"
            message="Send guidance to one of your assigned users and it will be listed here."
            action={
              canGiveFeedback ? (
                <button type="button" onClick={() => setFormOpen(true)} className="btn-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Give Feedback
                </button>
              ) : null
            }
          />
        </section>
      ) : (
        <>
          <section aria-label="Feedback list" className="flex flex-col gap-4">
            {feedback.map((item) => (
              <article key={item.id} className="card flex flex-col gap-4 p-5 sm:flex-row">
                <Avatar user={item.user} size="md" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="truncate font-title text-title-md text-light-on-surface">
                        To {item.user?.name || 'User'}
                      </h2>
                      <p className="truncate font-body text-body-sm text-light-on-surface-muted">
                        {item.user?.email || ''}
                      </p>
                    </div>
                    <p className="flex shrink-0 items-center gap-1.5 font-body text-body-sm tabular-nums text-light-on-surface-muted">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(item.createdAt)}
                    </p>
                  </div>

                  {item.workoutPlan ? (
                    <div>
                      <span className="badge-exercise inline-flex items-center gap-1.5">
                        <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.workoutPlan.title}
                      </span>
                    </div>
                  ) : null}

                  <p className="whitespace-pre-line font-body text-body-md text-light-on-surface">
                    {item.message}
                  </p>
                </div>
              </article>
            ))}
          </section>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <FeedbackFormModal
        open={formOpen}
        users={users}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />
    </>
  );
}
