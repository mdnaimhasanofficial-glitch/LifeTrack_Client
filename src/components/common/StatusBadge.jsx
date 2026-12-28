const VARIANT_CLASSES = {
  active: 'badge-success',
  completed: 'badge-water',
  inactive: 'badge-neutral',
  admin: 'badge-sleep',
  trainer: 'badge-exercise',
  user: 'badge-neutral',
  success: 'badge-success',
};

/**
 * Small reusable badge for statuses and account roles.
 */
export default function StatusBadge({ value, label, variant }) {
  const key = variant || String(value || '').toLowerCase();
  const text = label || value || 'Unknown';

  return <span className={VARIANT_CLASSES[key] || 'badge-neutral'}>{text}</span>;
}
