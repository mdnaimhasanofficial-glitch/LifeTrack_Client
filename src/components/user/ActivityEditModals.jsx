import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { ErrorAlert } from '../common/PageState.jsx';
import api, { getApiErrorMessage } from '../../services/api.js';
import { EXERCISE_TYPES } from '../../utils/constants.js';
import { localDateTimeToIso, toDateInputValue, toDateTimeLocalValue } from '../../utils/format.js';

function ModalActions({ onClose, submitting, submitLabel = 'Save Changes' }) {
  return (
    <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
      <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
        Cancel
      </button>
      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </div>
  );
}

export function WaterEditModal({ record, onClose, onSaved }) {
  const [amount, setAmount] = useState(String(record.amount ?? ''));
  const [date, setDate] = useState(toDateInputValue(record.date));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || !Number.isInteger(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a whole number of milliliters greater than 0.');
      return;
    }

    if (parsedAmount > 5000) {
      setError('Water amount cannot be more than 5,000 ml in one entry.');
      return;
    }

    if (!date) {
      setError('Please choose a date.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.patch(`/water/${record.id}`, {
        amount: parsedAmount,
        date,
      });
      onSaved(response.data.data.record);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update this water entry.'));
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      title="Edit Water Intake"
      description="Update the amount or date for this hydration entry."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <ErrorAlert message={error} />
        <label className="flex flex-col gap-1">
          <span className="field-label">Amount (ml)</span>
          <input
            type="number"
            min="1"
            max="5000"
            step="1"
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="input-base tabular-nums"
            required
            autoFocus
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">Date</span>
          <input
            type="date"
            value={date}
            max={toDateInputValue(new Date())}
            onChange={(event) => setDate(event.target.value)}
            className="input-base"
            required
          />
        </label>
        <ModalActions onClose={onClose} submitting={submitting} />
      </form>
    </Modal>
  );
}

export function ExerciseEditModal({ record, onClose, onSaved }) {
  const [exerciseName, setExerciseName] = useState(record.exerciseName || '');
  const [exerciseType, setExerciseType] = useState(record.exerciseType || EXERCISE_TYPES[0]);
  const [duration, setDuration] = useState(String(record.duration ?? ''));
  const [date, setDate] = useState(toDateInputValue(record.date));
  const [notes, setNotes] = useState(record.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const typeOptions = EXERCISE_TYPES.includes(exerciseType)
    ? EXERCISE_TYPES
    : [exerciseType, ...EXERCISE_TYPES];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedName = exerciseName.trim();
    const parsedDuration = Number(duration);

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError('Exercise name must be between 2 and 80 characters.');
      return;
    }

    if (!Number.isFinite(parsedDuration) || !Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      setError('Duration must be a whole number of minutes greater than 0.');
      return;
    }

    if (parsedDuration > 1440) {
      setError('Duration cannot be more than 1,440 minutes.');
      return;
    }

    if (!date) {
      setError('Please choose a date.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.patch(`/exercise/${record.id}`, {
        exerciseName: trimmedName,
        exerciseType,
        duration: parsedDuration,
        date,
        notes: notes.trim(),
      });
      onSaved(response.data.data.record);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update this workout.'));
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      title="Edit Workout"
      description="Update the details of this exercise session."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <ErrorAlert message={error} />
        <label className="flex flex-col gap-1">
          <span className="field-label">Exercise name</span>
          <input
            type="text"
            value={exerciseName}
            onChange={(event) => setExerciseName(event.target.value)}
            className="input-base"
            maxLength={80}
            required
            autoFocus
          />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="field-label">Exercise type</span>
            <select
              value={exerciseType}
              onChange={(event) => setExerciseType(event.target.value)}
              className="select-base"
            >
              {typeOptions.map((type) => (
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
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              className="input-base tabular-nums"
              required
            />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          <span className="field-label">Date</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="input-base"
            required
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="field-label">Notes (optional)</span>
          <textarea
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="input-base resize-y"
            maxLength={300}
            placeholder="How did the session go?"
          />
        </label>
        <ModalActions onClose={onClose} submitting={submitting} />
      </form>
    </Modal>
  );
}

export function SleepEditModal({ record, onClose, onSaved }) {
  const [sleepTime, setSleepTime] = useState(toDateTimeLocalValue(record.sleepTime));
  const [wakeTime, setWakeTime] = useState(toDateTimeLocalValue(record.wakeTime));
  const [notes, setNotes] = useState(record.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!sleepTime || !wakeTime) {
      setError('Bedtime and wake-up time are both required.');
      return;
    }

    const sleepDate = new Date(sleepTime);
    const wakeDate = new Date(wakeTime);

    if (Number.isNaN(sleepDate.getTime()) || Number.isNaN(wakeDate.getTime())) {
      setError('Please enter valid bedtime and wake-up times.');
      return;
    }

    if (wakeDate.getTime() <= sleepDate.getTime()) {
      setError('Wake-up time must be after bedtime.');
      return;
    }

    if (wakeDate.getTime() - sleepDate.getTime() > 24 * 60 * 60 * 1000) {
      setError('Sleep duration cannot be more than 24 hours.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.patch(`/sleep/${record.id}`, {
        sleepTime: localDateTimeToIso(sleepTime),
        wakeTime: localDateTimeToIso(wakeTime),
        notes: notes.trim(),
      });
      onSaved(response.data.data.record);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update this sleep log.'));
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      title="Edit Sleep Log"
      description="Adjust bedtime, wake-up time, or notes. Duration is recalculated automatically."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <ErrorAlert message={error} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="field-label">Bedtime</span>
            <input
              type="datetime-local"
              value={sleepTime}
              onChange={(event) => setSleepTime(event.target.value)}
              className="input-base"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="field-label">Wake-up time</span>
            <input
              type="datetime-local"
              value={wakeTime}
              onChange={(event) => setWakeTime(event.target.value)}
              className="input-base"
              required
            />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          <span className="field-label">Notes (optional)</span>
          <textarea
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="input-base resize-y"
            maxLength={300}
            placeholder="Anything worth remembering about this sleep?"
          />
        </label>
        <ModalActions onClose={onClose} submitting={submitting} />
      </form>
    </Modal>
  );
}
