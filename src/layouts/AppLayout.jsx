import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import Brand from '../components/common/Brand.jsx';
import Avatar from '../components/common/Avatar.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { NAVIGATION_BY_ROLE, PAGE_TITLES } from '../routes/navigation.js';
import { getRoleHomePath, getRoleLabel, normalizeRole } from '../utils/roles.js';
import { formatLongDate } from '../utils/format.js';

function SidebarContent({ items, homePath, roleLabel, onNavigate, onLogout }) {
  return (
    <>
      <div className="flex flex-col gap-5 pt-4">
        <div className="flex items-center justify-between px-6">
          <Brand to={homePath} compact className="px-1 py-1" />
          <button
            type="button"
            onClick={onNavigate}
            className="btn-icon lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="-mt-2 px-7 font-label text-label-sm uppercase tracking-wide text-light-on-surface-muted">
          {roleLabel} workspace
        </p>

        <nav aria-label="Main navigation" className="flex flex-col gap-1 px-4">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-sm px-3 py-2.5 font-label text-label-lg transition-colors duration-150 ${
                  isActive
                    ? 'bg-soft-green-tint text-on-success-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-subtle hover:text-light-on-surface'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-success' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-light-outline p-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left font-label text-label-lg text-light-on-surface-variant transition-colors duration-150 hover:bg-error-container hover:text-on-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  const role = normalizeRole(user);
  const navItems = NAVIGATION_BY_ROLE[role] || [];
  const homePath = getRoleHomePath(role);
  const roleLabel = getRoleLabel(role);
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  const pageTitle =
    location.pathname === '/dashboard'
      ? `Welcome back, ${firstName}`
      : PAGE_TITLES[location.pathname] || 'LifeTrack';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-light-surface">
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-30 bg-light-on-surface/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        id="app-sidebar"
        className={`fixed left-0 top-0 z-40 flex h-full w-60 shrink-0 flex-col justify-between border-r border-light-outline bg-light-surface-card transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:transition-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent
          items={navItems}
          homePath={homePath}
          roleLabel={roleLabel}
          onNavigate={() => setSidebarOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-light-outline bg-light-surface-card px-4 py-3.5 md:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex shrink-0 items-center justify-center rounded-sm border border-light-outline p-2 text-light-on-surface transition-colors hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green lg:hidden"
              aria-label="Open navigation menu"
              aria-controls="app-sidebar"
              aria-expanded={sidebarOpen}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex min-w-0 flex-col">
              <h1 className="truncate font-title text-title-lg text-light-on-surface">{pageTitle}</h1>
              <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
                {formatLongDate(new Date())}
              </p>
            </div>
          </div>

          <NavLink
            to="/profile"
            aria-label="Open profile"
            className="inline-flex shrink-0 items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-green sm:pr-3"
          >
            <Avatar user={user} size="sm" />
            <span className="hidden max-w-[160px] flex-col items-start leading-tight sm:flex">
              <span className="max-w-[160px] truncate font-label text-label-lg text-light-on-surface">
                {user?.name}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-muted">{roleLabel}</span>
            </span>
          </NavLink>
        </header>

        <main className="flex-1">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 p-4 md:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
