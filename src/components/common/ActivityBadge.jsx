const BADGE_CLASSES = {
  Water: 'badge-water',
  Exercise: 'badge-exercise',
  Sleep: 'badge-sleep',
};

export default function ActivityBadge({ type }) {
  const label = type || 'Other';
  return <span className={BADGE_CLASSES[label] || 'badge-neutral'}>{label}</span>;
}
