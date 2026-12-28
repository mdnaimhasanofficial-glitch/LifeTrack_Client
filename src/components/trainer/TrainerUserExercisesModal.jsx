import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Clock, Dumbbell } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Avatar from '../common/Avatar.jsx';
import {
  EmptyState,
  ErrorAlert,
  PageLoader,
} from '../common/PageState.jsx';
import api, { getApiErrorMessage } from '../../services/api.js';
import { formatDate, formatDuration } from '../../utils/format.js';

/**
 * Trainer-only drilldown showing an assigned user's basic profile and
 * exercise records. Water and sleep data are never requested here.
 */
export default function TrainerUserExercisesModal({ open, user, onClose }) {
  const userId = user?.id || '';
  const [profileData, setProfileData] = useState(null);
  const [records, setRecords] = useState([]);
  const [totalDuration, setTotalDuration] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadDetails = useCallback(async () => {
    if (!userId) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const [profileResponse, exercisesResponse] = await Promise.all([
        api.get(`/trainer/users/${userId}`),
        api.get(`/trainer/users/${userId}/exercises`, { params: { limit: 50 } }),
      ]);

      setProfileData(profileResponse.data.data);
      const exerciseData = exercisesResponse.data.data;
      setRecords(exerciseData.records || []);
      setTotalDuration(exerciseData.totalDuration || 0);
      setTotalRecords(exerciseData.pagination?.total ?? exerciseData.records?.length ?? 0);
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Could not load this user's exercise records.")
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (open && userId) {
      setProfileData(null);
      setRecords([]);
      setTotalDuration(0);
      setTotalRecords(0);
      loadDetails();
    }
  }, [open, userId, loadDetails]);

  const exerciseUser = profileData?.user || user;
  const assignedAt = profileData?.assignment?.assignedAt || user?.assignedAt || null;

  return (
    <Modal
      open={open}
      title={`${user?.name || 'Assigned user'}'s Exercise Records`}
      description="Only exercise logs are visible to trainers. Water and sleep records stay private to the user."
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      {error ? <ErrorAlert message={error} onRetry={loadDetails} className="mb-4" /> : null}

      {loading ? (
        <PageLoader label="Loading exercise records..." />
      ) : (
        <div className="flex flex-col gap-5">
          {exerciseUser ? (
            <div className="flex flex-col gap-3 rounded-sm bg-light-surface-subtle p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar user={exerciseUser} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-title text-title-md text-light-on-surface">
                    {exerciseUser.name}
                  </p>
                  <p className="truncate font-body text-body-sm text-light-on-surface-variant">
                    {exerciseUser.email}
                  </p>
                  {assignedAt ? (
                    <p className="font-body text-label-sm tabular-nums text-light-on-surface-muted">
                      Assigned to you since {formatDate(assignedAt)}
                    </p>
                  ) : null}
                </div>
              </div>

              {profileData?.stats ? (
                <div className="flex gap-4 sm:gap-6">
                  <div>
                    <p className="font-headline text-headline-md tabular-nums text-light-on-surface">
                      {profileData.stats.activeWorkoutPlans}
                    </p>
                    <p className="font-label text-label-sm text-light-on-surface-muted">Active plans</p>
                  </div>
                  <div>
                    <p className="font-headline text-headline-md tabular-nums text-light-on-surface">
                      {profileData.stats.totalWorkoutPlans}
                    </p>
                    <p className="font-label text-label-sm text-light-on-surface-muted">Total plans</p>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">Exercise History</h3>
              <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
                {totalRecords} {totalRecords === 1 ? 'session' : 'sessions'} ·{' '}
                {formatDuration(totalDuration)} total
              </p>
            </div>

            {records.length === 0 ? (
              <EmptyState
                icon={Dumbbell}
                title="No exercise records yet"
                message="This user has not logged any workouts."
              />
            ) : (
              <div className="-mx-1 overflow-x-auto px-1">
                <table className="w-full min-w-[540px] border-collapse text-left">
                  <thead>
                    <tr>
                      <th scope="col" className="table-head">Date</th>
                      <th scope="col" className="table-head">Exercise</th>
                      <th scope="col" className="table-head">Type</th>
                      <th scope="col" className="table-head">Duration</th>
                      <th scope="col" className="table-head !pr-0">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id}>
                        <td className="table-cell whitespace-nowrap text-body-sm tabular-nums text-light-on-surface-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatDate(record.date)}
                          </span>
                        </td>
                        <td className="table-cell pr-3 font-medium">{record.exerciseName}</td>
                        <td className="table-cell pr-3">
                          <span className="badge-neutral">{record.exerciseType}</span>
                        </td>
                        <td className="table-cell whitespace-nowrap pr-3 tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-light-on-surface-muted" aria-hidden="true" />
                            {record.duration} min
                          </span>
                        </td>
                        <td className="table-cell !pr-0 text-body-sm text-light-on-surface-variant">
                          {record.notes || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {totalRecords > records.length ? (
                  <p className="pt-3 font-body text-body-sm text-light-on-surface-muted">
                    Showing the {records.length} most recent sessions.
                  </p>
                ) : null}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">
              Close
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
