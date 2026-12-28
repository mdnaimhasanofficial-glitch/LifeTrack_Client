import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, ClipboardList, MessageSquare } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from '../../components/common/PageState.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { formatDate } from '../../utils/format.js';

export default function FeedbackOverview() {
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/feedback', { params: { page, limit: 10 } });
      const result = response.data.data;
      setFeedback(result.feedback || []);
      setPagination(result.pagination || null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load feedback records.'));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  if (loading) {
    return <PageLoader label="Loading feedback overview..." />;
  }

  if (error) {
    return (
      <ErrorState title="Feedback unavailable" message={error} onRetry={loadFeedback} />
    );
  }

  const total = pagination?.total ?? feedback.length;

  return (
    <>
      <section className="card p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-title text-title-md text-light-on-surface">Feedback Overview</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              All trainer feedback across the platform. Trainers only send feedback to their
              currently assigned users.
            </p>
          </div>
          <p className="shrink-0 font-body text-body-sm tabular-nums text-light-on-surface-muted">
            {total} {total === 1 ? 'entry' : 'entries'}
          </p>
        </div>
      </section>

      {feedback.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={MessageSquare}
            title="No feedback yet"
            message="Feedback sent by trainers to their assigned users will appear here."
          />
        </section>
      ) : (
        <>
          <section aria-label="All feedback" className="flex flex-col gap-4">
            {feedback.map((item) => (
              <article key={item.id} className="card flex flex-col gap-4 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Avatar user={item.trainer} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-label text-label-lg text-light-on-surface">
                          {item.trainer?.name || 'Trainer'}
                        </p>
                        <p className="font-label text-label-sm text-light-on-surface-muted">Trainer</p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-light-on-surface-muted"
                      aria-hidden="true"
                    />
                    <div className="flex items-center gap-2">
                      <Avatar user={item.user} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-label text-label-lg text-light-on-surface">
                          {item.user?.name || 'User'}
                        </p>
                        <p className="font-label text-label-sm text-light-on-surface-muted">User</p>
                      </div>
                    </div>
                  </div>

                  <p className="flex shrink-0 items-center gap-1.5 font-body text-body-sm tabular-nums text-light-on-surface-muted">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatDate(item.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm text-light-on-surface-muted">
                  <span>From: {item.trainer?.email || '—'}</span>
                  <span>To: {item.user?.email || '—'}</span>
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
              </article>
            ))}
          </section>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
