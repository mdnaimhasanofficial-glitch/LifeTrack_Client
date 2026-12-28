const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

export const NUMBER_FORMATTER = new Intl.NumberFormat('en-US');

/**
 * Convert API values to Date. Calendar-only strings (YYYY-MM-DD) are parsed in
 * local time so they never shift a day in negative UTC offsets.
 */
const parseDate = (value) => {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === 'string') {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());

    if (dateOnly) {
      return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
    }
  }

  return new Date(value);
};

export const formatNumber = (value) => NUMBER_FORMATTER.format(Number(value) || 0);

export const formatDate = (value) => {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  const date = parseDate(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return DATE_FORMATTER.format(date);
};

export const formatLongDate = (value = new Date()) => {
  const date = parseDate(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return LONG_DATE_FORMATTER.format(date);
};

export const formatTime = (value) => {
  if (!value) {
    return '—';
  }

  const date = parseDate(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return TIME_FORMATTER.format(date);
};

export const formatDuration = (totalMinutes = 0) => {
  const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }

  return `${hours}h ${String(remainingMinutes).padStart(2, '0')}m`;
};

export const formatHours = (totalMinutes = 0) => {
  const hours = (Number(totalMinutes) || 0) / 60;
  return `${hours.toFixed(1)}h`;
};

/** Local calendar date as YYYY-MM-DD, safe for date inputs and API filters. */
export const toDateInputValue = (value = new Date()) => {
  const date = parseDate(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** Local date and time as YYYY-MM-DDTHH:mm, safe for datetime-local inputs. */
export const toDateTimeLocalValue = (value = new Date()) => {
  const date = parseDate(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${toDateInputValue(date)}T${hours}:${minutes}`;
};

/** Convert a datetime-local input value (local time) into an ISO timestamp. */
export const localDateTimeToIso = (value) => {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
};

/** Derive the display title of a hydration entry from the time it was logged. */
export const getWaterTitle = (value) => {
  const date = parseDate(value);
  const hour = Number.isNaN(date.getTime()) ? 12 : date.getHours();

  if (hour < 12) return 'Morning Hydration';
  if (hour < 17) return 'Afternoon Hydration';
  if (hour < 21) return 'Evening Hydration';
  return 'Night Hydration';
};

/** Minutes between two HH:mm values; wraps past midnight. Returns 0 when invalid. */
export const calculateSleepMinutes = (sleepTime, wakeTime) => {
  if (!sleepTime || !wakeTime) {
    return 0;
  }

  const [sleepHour, sleepMinute] = sleepTime.split(':').map(Number);
  const [wakeHour, wakeMinute] = wakeTime.split(':').map(Number);

  if (
    [sleepHour, sleepMinute, wakeHour, wakeMinute].some((part) => !Number.isFinite(part))
  ) {
    return 0;
  }

  const sleepTotal = sleepHour * 60 + sleepMinute;
  const wakeTotal = wakeHour * 60 + wakeMinute;

  if (sleepTotal === wakeTotal) {
    return 0;
  }

  return (wakeTotal - sleepTotal + 1440) % 1440;
};

/**
 * Build ISO timestamps for a time-only sleep form.
 * The most recent completed sleep window is assumed: if today's wake-up time is
 * still in the future, the window ended yesterday.
 */
export const buildSleepDateTimes = (sleepTime, wakeTime, now = new Date()) => {
  const duration = calculateSleepMinutes(sleepTime, wakeTime);

  if (duration <= 0) {
    return null;
  }

  const [wakeHour, wakeMinute] = wakeTime.split(':').map(Number);
  const wakeDate = new Date(now);
  wakeDate.setHours(wakeHour, wakeMinute, 0, 0);

  if (wakeDate.getTime() > now.getTime()) {
    wakeDate.setDate(wakeDate.getDate() - 1);
  }

  const sleepDate = new Date(wakeDate.getTime() - duration * 60000);

  return {
    sleepTime: sleepDate.toISOString(),
    wakeTime: wakeDate.toISOString(),
    duration,
  };
};
