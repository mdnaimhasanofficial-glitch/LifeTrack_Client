import { useEffect, useState } from 'react';

const SIZE_CLASSES = {
  sm: 'h-9 w-9 text-body-sm',
  md: 'h-12 w-12 text-title-md',
  lg: 'h-20 w-20 text-headline-md',
};

const getInitials = (name = '') => {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return 'LT';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function Avatar({ user, size = 'sm', className = '' }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = user?.profileImage || '';

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  const baseClasses = `${SIZE_CLASSES[size] || SIZE_CLASSES.sm} shrink-0 rounded-full ${
    imageUrl && !imageFailed
      ? 'border border-light-outline object-cover'
      : 'inline-flex items-center justify-center border border-light-outline bg-soft-green-tint font-title text-on-success-container'
  } ${className}`;

  if (imageUrl && !imageFailed) {
    return (
      <img
        src={imageUrl}
        alt={user?.name ? `${user.name}'s profile` : 'Profile'}
        className={baseClasses}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <span className={baseClasses} aria-hidden="true">
      {getInitials(user?.name)}
    </span>
  );
}
