import { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, Moon, Pencil, Trash2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import { EmptyState, ErrorAlert, ErrorState, PageLoader } from '../../components/common/PageState.jsx';
import { SleepEditModal } from '../../components/user/ActivityEditModals.jsx';
import WeeklyBarChart from '../../components/common/WeeklyBarChart.jsx';
import {
  buildSleepDateTimes,
  calculateSleepMinutes,
  formatDate,
  formatDuration,
  formatTime,
} from '../../utils/format.js';

const DEFAULT_SLEEP_TIME = '23:00';
const DEFAULT_WAKE_TIME = '07:00';

export default function SleepTracking() {
  const [records, setRecords] = useState([]);
  const [weekly, setWeekly] = useState(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [formError, setFormError] = useState('');
  const [sleepTime, setSleepTime] = useState(DEFAULT_SLEEP_TIME);
  const [wakeTime, setWakeTime] = useState(DEFAULT_WAKE_TIME);
  const [submitting, setSubmitting] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadHistory = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setLoadError('');
    }

    try {
      const response = await api.get('/sleep/history', { params: { limit: 100 } });
      const history = response.data.data;
      setRecords(history.records);
      setWeekly(history.weekly);
      setTotal(history.pagination?.total ?? history.records.length);
      setLoadError('');
      return true;
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not load your sleep history.');
      if (silent) {
        setHistoryError(message);
      } else {
        setLoadError(message);
      }
      return false;
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const duration = calculateSleepMinutes(sleepTime, wakeTime);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setHistoryError('');

    if (!sleepTime || !wakeTime) {
      setFormError('Enter both a bedtime and a wake-up time.');
      return;
    }

    if (duration <= 0) {
      setFormError('Bedtime and wake-up time cannot be the same.');
      return;
    }

    const timings = buildSleepDateTimes(sleepTime, wakeTime);

    if (!timings) {
      setFormError('Enter valid bedtime and wake-up times.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/sleep', {
        sleepTime: timings.sleepTime,
        wakeTime: timings.wakeTime,
      });
      setSleepTime(DEFAULT_SLEEP_TIME);
      setWakeTime(DEFAULT_WAKE_TIME);
      await loadHistory(true);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError, 'Could not save your sleep log.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      'Delete this sleep log? This cannot be undone.'
    );

    if (!confirmed) {
      return;
    }

    setHistoryError('');
    setDeletingId(record.id);

    try {
      await api.delete(`/sleep/${record.id}`);
      await loadHistory(true);
    } catch (requestError) {
      setHistoryError(getApiErrorMessage(requestError, 'Could not delete this sleep log.'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = async () => {
    setEditingRecord(null);
    await loadHistory(true);
  };

  if (loading) {
    return <PageLoader label="Loading your sleep logs..." />;
  }

  if (loadError) {
    return <ErrorState title="Sleep tracking unavailable" message={loadError} onRetry={() => loadHistory()} />;
  }

  const weeklyDays = weekly?.days || [];

  return (
    <>
      <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Log sleep form */}
        <article className="card flex flex-col gap-5 p-6 lg:col-span-5">
          <header className="flex flex-col gap-1">
            <h2 className="font-title text-title-md text-light-on-surface">Log Sleep</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Duration calculates automatically from bedtime and wake-up.
            </p>
          </header>

          {formError ? <ErrorAlert message={formError} /> : null}

          <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="field-label">Sleep start time</span>
                <input
                  type="time"
                  value={sleepTime}
                  onChange={(event) => setSleepTime(event.target.value)}
                  className="input-base tabular-nums"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="field-label">Wake-up time</span>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(event) => setWakeTime(event.target.value)}
                  className="input-base tabular-nums"
                  required
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-sm bg-sleep-container px-4 py-4 text-on-sleep-container">
              <span className="flex items-center gap-2 font-label text-label-lg">
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                Calculated duration
              </span>
              <span className="font-headline text-headline-md tabular-nums" aria-live="polite">
                {duration > 0 ? formatDuration(duration) : '—'}
              </span>
            </div>

            <button type="submit" className="btn-primary mt-auto w-full" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Saving sleep log...' : 'Save Sleep Log'}
            </button>
          </form>
        </article>

        {/* Weekly sleep chart */}
        <article className="card flex min-w-0 flex-col gap-4 p-6 lg:col-span-7">
          <header className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Weekly Sleep Duration</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Hours slept per night (Mon–Sun)
              </p>
            </div>
            <span className="shrink-0 font-label text-label-md tabular-nums text-light-on-surface-variant">
              Avg: {weekly?.average ? formatDuration(weekly.average) : '0m'}
            </span>
          </header>

          <div className="flex flex-1 items-end pt-2">
            <div className="w-full">
              <WeeklyBarChart days={weeklyDays} variant="sleep" />
            </div>
          </div>
        </article>
      </section>

      {/* Sleep history */}
      <section className="card flex min-w-0 flex-col gap-4 p-6" aria-labelledby="sleep-history-heading">
        <header className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 id="sleep-history-heading" className="font-title text-title-md text-light-on-surface">
              Sleep History
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">Recent sleep logs</p>
          </div>
          <span className="shrink-0 font-label text-label-md tabular-nums text-light-on-surface-variant">
            {total} {total === 1 ? 'night' : 'nights'}
          </span>
        </header>

        {historyError ? <ErrorAlert message={historyError} onRetry={() => loadHistory(true)} /> : null}

        {records.length === 0 ? (
          <EmptyState
            icon={Moon}
            message="No sleep logs yet. Log last night's sleep using the form above."
          />
        ) : (
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr>
                  <th scope="col" className="table-head">Date</th>
                  <th scope="col" className="table-head">Bedtime</th>
                  <th scope="col" className="table-head">Wake-up</th>
                  <th scope="col" className="table-head">Duration</th>
                  <th scope="col" className="table-head !pr-0 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td className="table-cell whitespace-nowrap">{formatDate(record.date)}</td>
                    <td className="table-cell whitespace-nowrap tabular-nums text-light-on-surface-variant">
                      {formatTime(record.sleepTime)}
                    </td>
                    <td className="table-cell whitespace-nowrap tabular-nums text-light-on-surface-variant">
                      {formatTime(record.wakeTime)}
                    </td>
                    <td className="table-cell">
                      <span className="badge-sleep tabular-nums">{formatDuration(record.duration)}</span>
                    </td>
                    <td className="table-cell !pr-0">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingRecord(record)}
                          className="btn-icon"
                          aria-label={`Edit sleep log for ${formatDate(record.date)}`}
                          title="Edit sleep log"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(record)}
                          disabled={deletingId === record.id}
                          className="btn-icon-danger"
                          aria-label={`Delete sleep log for ${formatDate(record.date)}`}
                          title="Delete sleep log"
                        >
                          {deletingId === record.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingRecord ? (
        <SleepEditModal
          key={editingRecord.id}
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </>
  );
}
