import { useCallback, useEffect, useState } from 'react';
import { Droplet, Droplets, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import { QUICK_WATER_AMOUNTS } from '../../utils/constants.js';
import { EmptyState, ErrorAlert, ErrorState, PageLoader } from '../../components/common/PageState.jsx';
import { WaterEditModal } from '../../components/user/ActivityEditModals.jsx';
import { formatDate, formatNumber, formatTime, getWaterTitle } from '../../utils/format.js';

export default function WaterTracking() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [addingAmount, setAddingAmount] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadToday = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setLoadError('');
    }

    try {
      const response = await api.get('/water/today');
      setSummary(response.data.data);
      setLoadError('');
      return true;
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not load your water intake.');
      if (silent) {
        setActionError(message);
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
    loadToday();
  }, [loadToday]);

  const addWater = async (amount, token = amount) => {
    if (addingAmount !== null) {
      return false;
    }

    setActionError('');
    setAddingAmount(token);

    try {
      await api.post('/water', { amount });
      await loadToday(true);
      return true;
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Could not add your water intake.'));
      return false;
    } finally {
      setAddingAmount(null);
    }
  };

  const handleCustomSubmit = async (event) => {
    event.preventDefault();
    setActionError('');

    if (!customAmount.trim()) {
      setActionError('Enter an amount of water in milliliters.');
      return;
    }

    const amount = Number(customAmount);

    if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount <= 0) {
      setActionError('Enter a valid whole number of milliliters greater than 0.');
      return;
    }

    if (amount > 5000) {
      setActionError('Water amount cannot be more than 5,000 ml in one entry.');
      return;
    }

    const added = await addWater(amount, 'custom');

    if (added) {
      setCustomAmount('');
    }
  };

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Delete this ${formatNumber(record.amount)} ml water entry? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setActionError('');
    setDeletingId(record.id);

    try {
      await api.delete(`/water/${record.id}`);
      await loadToday(true);
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Could not delete this water entry.'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = async () => {
    setEditingRecord(null);
    await loadToday(true);
  };

  if (loading) {
    return <PageLoader label="Loading today's water intake..." />;
  }

  if (loadError) {
    return <ErrorState title="Water tracking unavailable" message={loadError} onRetry={() => loadToday()} />;
  }

  if (!summary) {
    return null;
  }

  const { total, goal, percentage, remaining, records, date } = summary;
  const progressWidth = Math.min(100, Math.max(0, percentage || 0));
  const isAdding = addingAmount !== null;

  return (
    <>
      {actionError ? <ErrorAlert message={actionError} /> : null}

      {/* Daily progress and custom amount */}
      <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <article className="card flex flex-col justify-between gap-6 p-6 lg:col-span-7">
          <div className="flex flex-col gap-4">
            <header className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-muted">
                  Today&apos;s Water Consumption
                </span>
                <div className="flex flex-wrap items-baseline gap-2">
                  <p className="font-display text-display-lg-mobile tabular-nums text-light-on-surface md:text-display-lg">
                    {formatNumber(total)} ml
                  </p>
                  <span className="font-body text-body-md tabular-nums text-light-on-surface-muted">
                    / {formatNumber(goal)} ml goal
                  </span>
                </div>
              </div>
              <span className="badge-water shrink-0 tabular-nums">{percentage}%</span>
            </header>

            <div className="flex flex-col gap-2">
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-light-surface-subtle"
                role="progressbar"
                aria-label="Daily water goal progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressWidth}
              >
                <div
                  className="h-full rounded-full bg-soft-green transition-[width] duration-150 ease-out"
                  style={{ width: `${progressWidth}%` }}
                />
              </div>
              <p className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                {remaining > 0
                  ? `${formatNumber(remaining)} ml remaining to reach your daily goal.`
                  : 'Daily hydration goal reached!'}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-light-outline pt-4">
            <span className="font-label text-label-md text-light-on-surface-muted">Quick add</span>
            <div className="flex flex-wrap gap-2">
              {QUICK_WATER_AMOUNTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => addWater(amount)}
                  disabled={isAdding}
                  className="btn-secondary min-w-[88px]"
                >
                  {addingAmount === amount ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  {amount}ml
                </button>
              ))}
            </div>
          </div>
        </article>

        <article className="card flex flex-col gap-5 p-6 lg:col-span-5">
          <header className="flex flex-col gap-1">
            <h2 className="font-title text-title-md text-light-on-surface">Log Custom Amount</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Enter any custom water volume in milliliters.
            </p>
          </header>

          <form onSubmit={handleCustomSubmit} className="mt-auto flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-1">
              <span className="field-label">Amount (ml)</span>
              <input
                type="number"
                min="1"
                max="5000"
                step="1"
                inputMode="numeric"
                value={customAmount}
                onChange={(event) => setCustomAmount(event.target.value)}
                placeholder="350"
                className="input-base tabular-nums"
              />
            </label>
            <button type="submit" className="btn-primary w-full" disabled={isAdding}>
              {addingAmount === 'custom' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Droplets className="h-4 w-4" aria-hidden="true" />
              )}
              {addingAmount === 'custom' ? 'Adding...' : 'Add Water'}
            </button>
          </form>
        </article>
      </section>

      {/* Today's water history */}
      <section className="card flex flex-col gap-4 p-6" aria-labelledby="water-history-heading">
        <header className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 id="water-history-heading" className="font-title text-title-md text-light-on-surface">
              Today&apos;s Water Intake History
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Entries logged on {formatDate(date)}
            </p>
          </div>
          <span className="shrink-0 font-label text-label-md tabular-nums text-light-on-surface-variant">
            {records.length} {records.length === 1 ? 'entry' : 'entries'}
          </span>
        </header>

        {records.length === 0 ? (
          <EmptyState
            icon={Droplets}
            message="No water logged today yet. Use a quick-add button above to start."
          />
        ) : (
          <ul className="divide-y divide-light-outline">
            {records.map((record) => (
              <li key={record.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-water-container text-on-water-container">
                    <Droplet className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-body text-body-md tabular-nums text-light-on-surface">
                      {formatNumber(record.amount)} ml
                    </p>
                    <p className="truncate font-body text-body-sm text-light-on-surface-muted">
                      {getWaterTitle(record.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                  <span className="mr-1 font-body text-body-sm tabular-nums text-light-on-surface-variant">
                    {formatTime(record.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingRecord(record)}
                    className="btn-icon"
                    aria-label={`Edit ${formatNumber(record.amount)} ml water entry`}
                    title="Edit entry"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(record)}
                    disabled={deletingId === record.id}
                    className="btn-icon-danger"
                    aria-label={`Delete ${formatNumber(record.amount)} ml water entry`}
                    title="Delete entry"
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
      </section>

      {editingRecord ? (
        <WaterEditModal
          key={editingRecord.id}
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </>
  );
}
