import { useCallback, useEffect, useState } from 'react';
import { History, Loader2, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import { EmptyState, ErrorAlert, ErrorState, PageLoader } from '../../components/common/PageState.jsx';
import ActivityBadge from '../../components/common/ActivityBadge.jsx';
import {
  ExerciseEditModal,
  SleepEditModal,
  WaterEditModal,
} from '../../components/user/ActivityEditModals.jsx';
import {
  formatDate,
  formatDuration,
  formatNumber,
  getWaterTitle,
  toDateInputValue,
} from '../../utils/format.js';

const CATEGORY_ENDPOINTS = {
  Water: 'water',
  Exercise: 'exercise',
  Sleep: 'sleep',
};

const getTimestamp = (value) => {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const normalizeActivities = (waterRecords, exerciseRecords, sleepRecords) => {
  const items = [
    ...waterRecords.map((record) => ({
      key: `water-${record.id}`,
      id: record.id,
      category: 'Water',
      title: getWaterTitle(record.createdAt),
      date: record.date,
      amountLabel: `${formatNumber(record.amount)} ml`,
      raw: record,
    })),
    ...exerciseRecords.map((record) => ({
      key: `exercise-${record.id}`,
      id: record.id,
      category: 'Exercise',
      title: record.exerciseName,
      date: record.date,
      amountLabel: `${record.duration} min`,
      raw: record,
    })),
    ...sleepRecords.map((record) => ({
      key: `sleep-${record.id}`,
      id: record.id,
      category: 'Sleep',
      title: 'Night Sleep',
      date: record.date,
      amountLabel: formatDuration(record.duration),
      raw: record,
    })),
  ];

  return items.sort((first, second) => {
    return (
      getTimestamp(second.date) - getTimestamp(first.date) ||
      getTimestamp(second.raw.createdAt) - getTimestamp(first.raw.createdAt)
    );
  });
};

export default function ActivityHistory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [deletingKey, setDeletingKey] = useState(null);

  const loadActivities = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setLoadError('');
    }

    try {
      const [waterResponse, exerciseResponse, sleepResponse] = await Promise.all([
        api.get('/water/history', { params: { limit: 100 } }),
        api.get('/exercise/history', { params: { limit: 100 } }),
        api.get('/sleep/history', { params: { limit: 100 } }),
      ]);

      setItems(
        normalizeActivities(
          waterResponse.data.data.records,
          exerciseResponse.data.data.records,
          sleepResponse.data.data.records
        )
      );
      setLoadError('');
      return true;
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not load your activity history.');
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
    loadActivities();
  }, [loadActivities]);

  const handleDelete = async (item) => {
    const endpoint = CATEGORY_ENDPOINTS[item.category];

    if (!endpoint) {
      return;
    }

    const confirmed = window.confirm(
      `Delete this ${item.category.toLowerCase()} activity (${item.title}, ${item.amountLabel})? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setActionError('');
    setDeletingKey(item.key);

    try {
      await api.delete(`/${endpoint}/${item.id}`);
      await loadActivities(true);
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Could not delete this activity.'));
    } finally {
      setDeletingKey(null);
    }
  };

  const handleSaved = async () => {
    setEditingItem(null);
    await loadActivities(true);
  };

  const handleResetFilters = () => {
    setCategoryFilter('all');
    setDateFilter('');
  };

  if (loading) {
    return <PageLoader label="Loading your activity history..." />;
  }

  if (loadError) {
    return <ErrorState title="Activity history unavailable" message={loadError} onRetry={() => loadActivities()} />;
  }

  const filteredItems = items.filter((item) => {
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesDate = !dateFilter || toDateInputValue(item.date) === dateFilter;
    return matchesCategory && matchesDate;
  });

  const hasFilters = categoryFilter !== 'all' || Boolean(dateFilter);

  return (
    <>
      {/* Filters */}
      <section className="card flex flex-col justify-between gap-4 p-6 md:flex-row md:items-end">
        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="field-label">Activity type</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="select-base"
            >
              <option value="all">All activities</option>
              <option value="Water">Water</option>
              <option value="Exercise">Exercise</option>
              <option value="Sleep">Sleep</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="field-label">Date</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="input-base"
            />
          </label>
        </div>

        <button type="button" onClick={handleResetFilters} className="btn-secondary md:shrink-0">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset Filters
        </button>
      </section>

      {actionError ? <ErrorAlert message={actionError} /> : null}

      {/* Combined log */}
      <section className="card flex min-w-0 flex-col gap-4 p-6" aria-labelledby="logged-activities-heading">
        <header className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 id="logged-activities-heading" className="font-title text-title-md text-light-on-surface">
              Logged Activities
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Combined log of water, exercise, and sleep
            </p>
          </div>
          <span className="shrink-0 font-label text-label-md tabular-nums text-light-on-surface-variant">
            {filteredItems.length} {filteredItems.length === 1 ? 'record' : 'records'}
          </span>
        </header>

        {items.length === 0 ? (
          <EmptyState
            icon={History}
            title="No activities logged yet"
            message="Log water, a workout, or your sleep and it will appear in this combined history."
          />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={History}
            title="No matching activities"
            message="No records match the selected filter. Try another activity type or date, or reset the filters."
            action={
              hasFilters ? (
                <button type="button" onClick={handleResetFilters} className="btn-secondary">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset Filters
                </button>
              ) : null
            }
          />
        ) : (
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr>
                  <th scope="col" className="table-head">Activity</th>
                  <th scope="col" className="table-head">Activity Type</th>
                  <th scope="col" className="table-head">Date</th>
                  <th scope="col" className="table-head text-right">Duration / Quantity</th>
                  <th scope="col" className="table-head !pr-0 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.key}>
                    <td className="table-cell pr-4">{item.title}</td>
                    <td className="table-cell pr-4">
                      <ActivityBadge type={item.category} />
                    </td>
                    <td className="table-cell whitespace-nowrap pr-4 text-body-sm tabular-nums text-light-on-surface-muted">
                      {formatDate(item.date)}
                    </td>
                    <td className="table-cell pl-4 text-right tabular-nums">{item.amountLabel}</td>
                    <td className="table-cell !pr-0">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          className="btn-icon"
                          aria-label={`Edit ${item.category.toLowerCase()} activity: ${item.title}`}
                          title="Edit activity"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deletingKey === item.key}
                          className="btn-icon-danger"
                          aria-label={`Delete ${item.category.toLowerCase()} activity: ${item.title}`}
                          title="Delete activity"
                        >
                          {deletingKey === item.key ? (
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

      {editingItem?.category === 'Water' ? (
        <WaterEditModal
          key={editingItem.key}
          record={editingItem.raw}
          onClose={() => setEditingItem(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {editingItem?.category === 'Exercise' ? (
        <ExerciseEditModal
          key={editingItem.key}
          record={editingItem.raw}
          onClose={() => setEditingItem(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {editingItem?.category === 'Sleep' ? (
        <SleepEditModal
          key={editingItem.key}
          record={editingItem.raw}
          onClose={() => setEditingItem(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </>
  );
}
