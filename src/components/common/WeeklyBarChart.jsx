import { formatHours } from '../../utils/format.js';

/**
 * Minimal bar chart used for weekly exercise minutes and nightly sleep hours.
 * `variant` selects the green activity palette or the indigo sleep palette.
 */
export default function WeeklyBarChart({ days = [], variant = 'exercise', unit = 'minutes' }) {
  const isSleep = variant === 'sleep';
  const values = days.map((day) => Math.max(0, Number(day.minutes) || 0));
  const maxValue = Math.max(...values, isSleep ? 480 : 60, 1);

  return (
    <div className="flex h-full min-h-[190px] items-end gap-2 sm:gap-3" role="img">
      {days.map((day) => {
        const minutes = Math.max(0, Number(day.minutes) || 0);
        const heightPercent = minutes > 0 ? Math.max(10, Math.round((minutes / maxValue) * 100)) : 6;
        const displayValue = isSleep ? formatHours(minutes) : `${minutes}`;
        const isActive = minutes > 0;

        return (
          <div key={day.date || day.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
            <span
              className={`font-label text-label-sm tabular-nums ${
                isSleep
                  ? isActive
                    ? 'text-on-sleep-container'
                    : 'text-light-on-surface-muted'
                  : isActive
                    ? 'text-light-on-surface-variant'
                    : 'text-light-on-surface-muted'
              }`}
            >
              {displayValue}
            </span>
            <div className="flex h-36 w-full items-end justify-center">
              <div
                className={`w-6 rounded-t-[6px] transition-[height] duration-200 ease-out sm:w-7 ${
                  isActive
                    ? isSleep
                      ? 'bg-sleep'
                      : 'bg-soft-green'
                    : 'bg-light-surface-subtle'
                }`}
                style={{ height: `${heightPercent}%` }}
                title={`${day.label}: ${isSleep ? formatHours(minutes) : `${minutes} ${unit}`}`}
              />
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant">{day.label}</span>
          </div>
        );
      })}
    </div>
  );
}
