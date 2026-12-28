export const ROLES = Object.freeze({
  ADMIN: 'admin',
  TRAINER: 'trainer',
  USER: 'user',
});

export const ROLE_LABELS = Object.freeze({
  admin: 'Admin',
  trainer: 'Trainer',
  user: 'User',
});

export const ROLE_HOME_PATHS = Object.freeze({
  admin: '/admin',
  trainer: '/trainer',
  user: '/dashboard',
});

export const normalizeRole = (value) => {
  const role = typeof value === 'string' ? value : value?.role;
  return ['admin', 'trainer', 'user'].includes(role) ? role : ROLES.USER;
};

export const getRoleHomePath = (value) => {
  const role = normalizeRole(value);
  return ROLE_HOME_PATHS[role] || ROLE_HOME_PATHS.user;
};

export const getRoleLabel = (value) => ROLE_LABELS[normalizeRole(value)];
