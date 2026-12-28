import { normalizeRole } from '../utils/roles.js';
import {
  ClipboardList,
  Droplets,
  Dumbbell,
  History,
  LayoutDashboard,
  MessageSquare,
  Moon,
  User,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';

export const NAVIGATION_BY_ROLE = {
  user: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/water', label: 'Water Tracking', icon: Droplets },
    { to: '/exercise', label: 'Exercise', icon: Dumbbell },
    { to: '/sleep', label: 'Sleep Tracking', icon: Moon },
    { to: '/history', label: 'Activity History', icon: History },
    { to: '/workout-plans', label: 'My Workout Plans', icon: ClipboardList },
    { to: '/feedback', label: 'Trainer Feedback', icon: MessageSquare },
    { to: '/profile', label: 'Profile', icon: User },
  ],
  trainer: [
    { to: '/trainer', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/trainer/users', label: 'My Assigned Users', icon: Users },
    { to: '/trainer/workout-plans', label: 'Workout Plans', icon: ClipboardList },
    { to: '/trainer/feedback', label: 'Feedback', icon: MessageSquare },
    { to: '/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/trainers', label: 'Trainer Management', icon: UserCog },
    { to: '/admin/assignments', label: 'Trainer Assignments', icon: UserCheck },
    { to: '/admin/workout-plans', label: 'Workout Plans', icon: ClipboardList },
    { to: '/admin/feedback', label: 'Feedback Overview', icon: MessageSquare },
    { to: '/profile', label: 'Profile', icon: User },
  ],
};

/** Whether the given role is allowed to open a frontend route. */
export const canAccessPath = (role, pathname) => {
  const items = NAVIGATION_BY_ROLE[normalizeRole(role)] || [];

  return items.some(
    ({ to }) => pathname === to || (to !== '/' && pathname.startsWith(`${to}/`))
  );
};

export const PAGE_TITLES = {
  '/water': 'Water Tracking',
  '/exercise': 'Exercise Tracking',
  '/sleep': 'Sleep Tracking',
  '/history': 'Activity History',
  '/workout-plans': 'My Workout Plans',
  '/feedback': 'Trainer Feedback',
  '/trainer': 'Trainer Dashboard',
  '/trainer/users': 'My Assigned Users',
  '/trainer/workout-plans': 'Workout Plans',
  '/trainer/feedback': 'Feedback',
  '/admin': 'Admin Dashboard',
  '/admin/users': 'User Management',
  '/admin/trainers': 'Trainer Management',
  '/admin/assignments': 'Trainer Assignments',
  '/admin/workout-plans': 'Workout Plans',
  '/admin/feedback': 'Feedback Overview',
  '/profile': 'Profile',
};
