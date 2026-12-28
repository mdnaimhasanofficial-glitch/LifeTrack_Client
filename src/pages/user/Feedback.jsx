import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, ClipboardList, MessageSquare } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import {
  EmptyState,
  ErrorState,
  PageLoader,
} from '../../components/common/PageState.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { formatDate } from '../../utils/format.js';

export default function Feedback() {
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
      setError(getApiErrorMessage(requestError, 'Could not load your feedback.'));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  if (loading) {
    return <PageLoader label="Loading trainer feedback..." />;
  }

  if (error) {
    return <ErrorState title="Feedback unavailable" message={error} onRetry={loadFeedback} />;
  }

  return (
    <>
      <section className="card p-5">
        <p className="font-body text-body-sm text-light-on-surface-muted">
          Notes and guidance from your assigned trainer. Feedback is private to you and your trainer.
        </p>
      </section>

      {feedback.length === 0 ? (
        <section className="card p-6">
          <EmptyState
            icon={MessageSquare}
            title="No feedback yet"
            message="When your trainer sends you feedback on your progress or workout plans, it will appear here."
          />
        </section>
      ) : (
        <>
          <section aria-label="Feedback list" className="flex flex-col gap-4">
            {feedback.map((item) => (
              <article key={item.id} className="card flex flex-col gap-4 p-5 sm:flex-row">
                <Avatar user={item.trainer} size="md" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="truncate font-title text-title-md text-light-on-surface">
                        {item.trainer?.name || 'Your trainer'}
                      </h2>
                      <p className="font-body text-body-sm text-light-on-surface-muted">Trainer</p>
                    </div>
                    <p className="flex items-center gap-1.5 font-body text-body-sm tabular-nums text-light-on-surface-muted">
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
    </>
  );
}
