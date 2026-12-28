const TONE_CLASSES = {
  water: 'bg-water-container text-water',
  exercise: 'bg-exercise-container text-exercise',
  sleep: 'bg-sleep-container text-sleep',
  success: 'bg-success-container text-success',
  neutral: 'bg-light-surface-subtle text-light-on-surface-variant',
};

/**
 * Reusable summary card used on the admin and trainer dashboards.
 */
export default function StatCard({ label, value, helper, icon: Icon, tone = 'success' }) {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.success;

  return (
    <article className="card flex min-h-[148px] flex-col justify-between gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="font-label text-label-lg text-light-on-surface-variant">{label}</span>
        {Icon ? (
          <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${toneClass}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-headline text-headline-lg tabular-nums text-light-on-surface">{value}</p>
        {helper ? (
          <p className="font-body text-body-sm text-light-on-surface-muted">{helper}</p>
        ) : null}
      </div>
    </article>
  );
}
