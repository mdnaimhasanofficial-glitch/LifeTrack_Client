import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import Modal from './Modal.jsx';
import { ErrorAlert } from './PageState.jsx';
import api, { getApiErrorMessage } from '../../services/api.js';

const createEmptyExercise = () => ({
  exerciseName: '',
  sets: '3',
  repetitions: '10',
  notes: '',
});

const toFormExercise = (exercise) => ({
  exerciseName: exercise.exerciseName || '',
  sets: String(exercise.sets ?? ''),
  repetitions: String(exercise.repetitions ?? ''),
  notes: exercise.notes || '',
});

/**
 * Shared create/edit workout plan dialog used by admin and trainer pages.
 * When `trainers` is provided, an optional trainer selector is rendered.
 */
export default function WorkoutPlanFormModal({
  open,
  mode = 'create',
  initialPlan = null,
  users = [],
  trainers = null,
  defaultUserId = '',
  onClose,
  onSaved,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [userId, setUserId] = useState('');
  const [trainerId, setTrainerId] = useState('');
  const [duration, setDuration] = useState('30');
  const [status, setStatus] = useState('active');
  const [exercises, setExercises] = useState([createEmptyExercise()]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const showTrainerField = Array.isArray(trainers);
  const isEdit = mode === 'edit' && Boolean(initialPlan?.id);

  useEffect(() => {
    if (!open) {
      return;
    }

    setTitle(initialPlan?.title || '');
    setDescription(initialPlan?.description || '');
    setUserId(initialPlan?.user?.id || defaultUserId || '');
    setTrainerId(initialPlan?.trainer?.id || '');
    setDuration(String(initialPlan?.duration ?? 30));
    setStatus(initialPlan?.status || 'active');
    setExercises(
      initialPlan?.exercises?.length
        ? initialPlan.exercises.map(toFormExercise)
        : [createEmptyExercise()]
    );
    setError('');
    setSubmitting(false);
  }, [open, initialPlan, defaultUserId]);

  const updateExercise = (index, field) => (event) => {
    const value = event.target.value;
    setExercises((current) =>
      current.map((exercise, exerciseIndex) =>
        exerciseIndex === index ? { ...exercise, [field]: value } : exercise
      )
    );
  };

  const addExercise = () => {
    setExercises((current) => [...current, createEmptyExercise()]);
  };

  const removeExercise = (index) => {
    setExercises((current) =>
      current.length <= 1 ? current : current.filter((_, exerciseIndex) => exerciseIndex !== index)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const parsedDuration = Number(duration);

    if (trimmedTitle.length < 2 || trimmedTitle.length > 100) {
      setError('Title must be between 2 and 100 characters long.');
      return;
    }

    if (trimmedDescription.length > 1000) {
      setError('Description must be at most 1,000 characters long.');
      return;
    }

    if (!userId) {
      setError('Choose the user this plan is assigned to.');
      return;
    }

    if (!Number.isInteger(parsedDuration) || parsedDuration < 1 || parsedDuration > 1440) {
      setError('Duration must be a whole number between 1 and 1,440 minutes.');
      return;
    }

    if (exercises.length === 0) {
      setError('Add at least one exercise to the workout plan.');
      return;
    }

    const normalizedExercises = [];

    for (let index = 0; index < exercises.length; index += 1) {
      const exercise = exercises[index];
      const position = index + 1;
      const exerciseName = exercise.exerciseName.trim();
      const sets = Number(exercise.sets);
      const repetitions = Number(exercise.repetitions);
      const notes = exercise.notes.trim();

      if (exerciseName.length < 2 || exerciseName.length > 80) {
        setError(`Exercise ${position} name must be between 2 and 80 characters long.`);
        return;
      }

      if (!Number.isInteger(sets) || sets < 1 || sets > 50) {
        setError(`Exercise ${position} sets must be a whole number between 1 and 50.`);
        return;
      }

      if (!Number.isInteger(repetitions) || repetitions < 1 || repetitions > 500) {
        setError(`Exercise ${position} repetitions must be a whole number between 1 and 500.`);
        return;
      }

      if (notes.length > 200) {
        setError(`Exercise ${position} notes must be at most 200 characters long.`);
        return;
      }

      normalizedExercises.push({ exerciseName, sets, repetitions, notes });
    }

    const payload = {
      title: trimmedTitle,
      description: trimmedDescription,
      user: userId,
      duration: parsedDuration,
      status: isEdit ? status : 'active',
      exercises: normalizedExercises,
    };

    if (showTrainerField) {
      payload.trainerId = trainerId || null;
    }

    setSubmitting(true);

    try {
      const response = isEdit
        ? await api.patch(`/workout-plans/${initialPlan.id}`, payload)
        : await api.post('/workout-plans', payload);
      onSaved(response.data.data.plan, mode);
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          isEdit ? 'Could not update this workout plan.' : 'Could not create this workout plan.'
        )
      );
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit Workout Plan' : 'Create Workout Plan'}
      description={
        isEdit
          ? 'Update the plan details, exercises, or assignment.'
          : 'Build a plan and assign it to a user.'
      }
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      {error ? <ErrorAlert message={error} className="mb-4" /> : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1">
          <span className="field-label">Plan title</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Beginner Strength Foundations"
            maxLength={100}
            className="input-base"
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="field-label">Description</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What should the user focus on with this plan?"
            rows={3}
            maxLength={1000}
            className="input-base resize-y"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="field-label">Assign to user</span>
            <select
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              className="select-base"
              required
            >
              <option value="">Select a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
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

        {showTrainerField ? (
          <label className="flex flex-col gap-1">
            <span className="field-label">Trainer (optional)</span>
            <select
              value={trainerId}
              onChange={(event) => setTrainerId(event.target.value)}
              className="select-base"
            >
              <option value="">
                {isEdit ? 'No trainer assigned to this plan' : "Use the user's assigned trainer, if any"}
              </option>
              {trainers.map((trainer) => (
                <option key={trainer.id} value={trainer.id}>
                  {trainer.name} ({trainer.email})
                </option>
              ))}
            </select>
            <span className="font-body text-body-sm text-light-on-surface-muted">
              Optional — leave blank to automatically reference the user&apos;s active trainer.
            </span>
          </label>
        ) : null}

        {isEdit ? (
          <label className="flex flex-col gap-1 sm:max-w-xs">
            <span className="field-label">Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="select-base"
            >
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        ) : null}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="field-label">Exercises</span>
            <button type="button" onClick={addExercise} className="btn-secondary !px-3 !py-1.5">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add exercise
            </button>
          </div>

          <div className="hidden gap-2 sm:grid sm:grid-cols-12">
            <span className="field-label col-span-4">Exercise name</span>
            <span className="field-label col-span-2">Sets</span>
            <span className="field-label col-span-2">Repetitions</span>
            <span className="field-label col-span-3">Notes</span>
            <span className="sr-only">Remove</span>
          </div>

          <div className="flex flex-col gap-2">
            {exercises.map((exercise, index) => (
              <div
                key={index}
                className="grid grid-cols-2 gap-2 rounded-sm border border-light-outline p-3 sm:grid-cols-12 sm:border-0 sm:p-0"
              >
                <input
                  type="text"
                  value={exercise.exerciseName}
                  onChange={updateExercise(index, 'exerciseName')}
                  placeholder="e.g. Push-ups"
                  aria-label={`Exercise ${index + 1} name`}
                  maxLength={80}
                  className="input-base col-span-2 sm:col-span-4"
                  required
                />
                <input
                  type="number"
                  min="1"
                  max="50"
                  step="1"
                  inputMode="numeric"
                  value={exercise.sets}
                  onChange={updateExercise(index, 'sets')}
                  placeholder="Sets"
                  aria-label={`Exercise ${index + 1} sets`}
                  className="input-base tabular-nums sm:col-span-2"
                  required
                />
                <input
                  type="number"
                  min="1"
                  max="500"
                  step="1"
                  inputMode="numeric"
                  value={exercise.repetitions}
                  onChange={updateExercise(index, 'repetitions')}
                  placeholder="Reps"
                  aria-label={`Exercise ${index + 1} repetitions`}
                  className="input-base tabular-nums sm:col-span-2"
                  required
                />
                <input
                  type="text"
                  value={exercise.notes}
                  onChange={updateExercise(index, 'notes')}
                  placeholder="Optional notes"
                  aria-label={`Exercise ${index + 1} notes`}
                  maxLength={200}
                  className="input-base col-span-2 sm:col-span-3"
                />
                <button
                  type="button"
                  onClick={() => removeExercise(index)}
                  disabled={exercises.length <= 1}
                  className="btn-icon-danger col-span-2 justify-self-end sm:col-span-1 sm:justify-self-start"
                  aria-label={`Remove exercise ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Plan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
