import { useCallback, useEffect, useRef, useState } from 'react';
import { Dumbbell, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import { EXERCISE_TYPES } from '../../utils/constants.js';
import { EmptyState, ErrorAlert, ErrorState, PageLoader } from '../../components/common/PageState.jsx';
import { ExerciseEditModal } from '../../components/user/ActivityEditModals.jsx';
import { formatDate, toDateInputValue } from '../../utils/format.js';

const createEmptyForm = () => ({
  exerciseName: '',
  exerciseType: EXERCISE_TYPES[0],
  duration: '',
  date: toDateInputValue(new Date()),
  notes: '',
});

export default function ExerciseTracking() {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [form, setForm] = useState(createEmptyForm);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const nameInputRef = useRef(null);

  const loadHistory = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setLoadError('');
    }

    try {
      const response = await api.get('/exercise', { params: { limit: 100 } });
      const history = response.data.data;
      setRecords(history.records);
      setTotal(history.pagination?.total ?? history.records.length);
      setLoadError('');
      return true;
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not load your workout history.');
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

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setHistoryError('');

    const trimmedName = form.exerciseName.trim();
    const duration = Number(form.duration);

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setFormError('Enter an exercise name between 2 and 80 characters.');
      return;
    }

    if (!form.exerciseType) {
      setFormError('Choose an exercise type.');
      return;
    }

    if (!form.duration.trim() || !Number.isFinite(duration) || !Number.isInteger(duration)) {
      setFormError('Enter a valid duration in whole minutes.');
      return;
    }

    if (duration <= 0) {
      setFormError('Duration must be greater than 0 minutes.');
      return;
    }

    if (duration > 1440) {
      setFormError('Duration cannot be more than 1,440 minutes.');
      return;
    }

    if (!form.date) {
      setFormError('Please choose a date.');
      return;
    }

    if (form.notes.trim().length > 300) {
      setFormError('Notes must be at most 300 characters long.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/exercise', {
        exerciseName: trimmedName,
        exerciseType: form.exerciseType,
        duration,
        date: form.date,
        notes: form.notes.trim(),
      });
      setForm(createEmptyForm());
      await loadHistory(true);
      nameInputRef.current?.focus();
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError, 'Could not add your workout.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Delete "${record.exerciseName}" from your workout history? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setHistoryError('');
    setDeletingId(record.id);

    try {
      await api.delete(`/exercise/${record.id}`);
      await loadHistory(true);
    } catch (requestError) {
      setHistoryError(getApiErrorMessage(requestError, 'Could not delete this workout.'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = async () => {
    setEditingRecord(null);
    await loadHistory(true);
  };

  if (loading) {
    return <PageLoader label="Loading your workouts..." />;
  }

  if (loadError) {
    return <ErrorState title="Exercise tracking unavailable" message={loadError} onRetry={() => loadHistory()} />;
  }

  return (
    <>
      <section className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Add workout form */}
        <article className="card flex flex-col gap-5 p-6 lg:col-span-5">
          <header className="flex flex-col gap-1">
            <h2 className="font-title text-title-md text-light-on-surface">Add Workout</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Log a completed exercise session.
            </p>
          </header>

          {formError ? <ErrorAlert message={formError} /> : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-1">
              <span className="field-label">Exercise name</span>
              <input
                ref={nameInputRef}
                type="text"
                value={form.exerciseName}
                onChange={updateField('exerciseName')}
                placeholder="e.g., Evening Cycling"
                maxLength={80}
                className="input-base"
                required
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="field-label">Exercise type</span>
                <select
                  value={form.exerciseType}
                  onChange={updateField('exerciseType')}
                  className="select-base"
                >
                  {EXERCISE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="field-label">Duration (minutes)</span>
                <input
                  type="number"
                  min="1"
                  max="1440"
                  step="1"
                  inputMode="numeric"
                  value={form.duration}
                  onChange={updateField('duration')}
                  placeholder="30"
                  className="input-base tabular-nums"
                  required
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="field-label">Date</span>
              <input
                type="date"
                value={form.date}
                onChange={updateField('date')}
                className="input-base"
                required
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="field-label">Notes (optional)</span>
              <textarea
                rows={2}
                value={form.notes}
                onChange={updateField('notes')}
                placeholder="Steady pace around the park"
                maxLength={300}
                className="input-base resize-y"
              />
            </label>

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Adding workout...' : 'Add Workout'}
            </button>
          </form>
        </article>

        {/* Workout history */}
        <article className="card flex min-w-0 flex-col gap-4 p-6 lg:col-span-7">
          <header className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-title text-title-md text-light-on-surface">Workout History</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Edit or remove logged exercise sessions
              </p>
            </div>
            <span className="shrink-0 font-label text-label-md tabular-nums text-light-on-surface-variant">
              {total} {total === 1 ? 'workout' : 'workouts'}
            </span>
          </header>

          {historyError ? <ErrorAlert message={historyError} onRetry={() => loadHistory(true)} /> : null}

          {records.length === 0 ? (
            <EmptyState
              icon={Dumbbell}
              message="No workouts logged yet. Add your first workout to get started."
            />
          ) : (
            <ul className="divide-y divide-light-outline">
              {records.map((record) => (
                <li key={record.id} className="flex items-start justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {record.exerciseName}
                      </h3>
                      <span className="badge-exercise">{record.exerciseType}</span>
                    </div>
                    <p
                      className="mt-1 truncate font-body text-body-sm tabular-nums text-light-on-surface-muted"
                      title={
                        record.notes
                          ? `${record.duration} min · ${formatDate(record.date)} · ${record.notes}`
                          : undefined
                      }
                    >
                      {record.duration} min · {formatDate(record.date)}
                      {record.notes ? ` · ${record.notes}` : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingRecord(record)}
                      className="btn-icon"
                      aria-label={`Edit workout ${record.exerciseName}`}
                      title="Edit workout"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(record)}
                      disabled={deletingId === record.id}
                      className="btn-icon-danger"
                      aria-label={`Delete workout ${record.exerciseName}`}
                      title="Delete workout"
                    >
                      {deletingId === record.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {editingRecord ? (
        <ExerciseEditModal
          key={editingRecord.id}
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </>
  );
}
