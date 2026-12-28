import { useCallback, useEffect, useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Avatar from '../common/Avatar.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import {
  ErrorAlert,
  InlineSuccess,
  PageLoader,
} from '../common/PageState.jsx';
import api, { getApiErrorMessage } from '../../services/api.js';
import { formatDate } from '../../utils/format.js';
import { getRoleLabel, normalizeRole } from '../../utils/roles.js';

const ROLE_OPTIONS = [
  { value: 'user', label: 'User' },
  { value: 'trainer', label: 'Trainer' },
  { value: 'admin', label: 'Admin' },
];

/**
 * Read-mostly account details dialog for administrators. Private tracking
 * records (water, sleep, exercise entries) are intentionally never requested.
 */
export default function UserDetailsModal({ open, userId, onClose, onChanged }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [roleValue, setRoleValue] = useState('user');
  const [confirmRole, setConfirmRole] = useState(false);
  const [roleSaving, setRoleSaving] = useState(false);
  const [roleError, setRoleError] = useState('');
  const [roleSuccess, setRoleSuccess] = useState('');

  const loadDetails = useCallback(async () => {
    if (!userId) {
      return;
    }

    setLoading(true);
    setError('');
    setRoleError('');
    setRoleSuccess('');
    setConfirmRole(false);

    try {
      const response = await api.get(`/admin/users/${userId}`);
      const data = response.data.data;
      setDetails(data);
      setRoleValue(normalizeRole(data.user));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load this account.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (open && userId) {
      setDetails(null);
      loadDetails();
    }
  }, [open, userId, loadDetails]);

  const handleRoleChange = async () => {
    if (!details?.user) {
      return;
    }

    const nextRole = roleValue;

    if (nextRole === normalizeRole(details.user)) {
      setConfirmRole(false);
      return;
    }

    setRoleSaving(true);
    setRoleError('');
    setRoleSuccess('');

    try {
      const response = await api.patch(`/admin/users/${details.user.id}/role`, { role: nextRole });
      const updatedUser = response.data.data.user;
      setDetails((current) => ({
        ...current,
        user: {
          ...current.user,
          ...updatedUser,
          assignedTrainer: nextRole === 'user' ? current.user.assignedTrainer : null,
          assignedAt: nextRole === 'user' ? current.user.assignedAt : null,
        },
      }));
      setConfirmRole(false);
      setRoleSuccess(`Role updated to ${getRoleLabel(updatedUser.role)}.`);
      if (typeof onChanged === 'function') {
        onChanged();
      }
    } catch (requestError) {
      setRoleError(getApiErrorMessage(requestError, 'Could not update this account role.'));
    } finally {
      setRoleSaving(false);
    }
  };

  const user = details?.user || null;
  const stats = details?.stats || null;
  const currentRole = user ? normalizeRole(user) : 'user';
  const roleChanged = Boolean(user) && roleValue !== currentRole;

  return (
    <Modal
      open={open}
      title="Account Details"
      description="Basic profile, coaching summary, and role settings."
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      {loading ? (
        <PageLoader label="Loading account details..." />
      ) : error ? (
        <ErrorAlert message={error} onRetry={loadDetails} />
      ) : user ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 rounded-sm bg-light-surface-subtle p-4 sm:flex-row sm:items-center">
            <Avatar user={user} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate font-headline text-headline-md text-light-on-surface">
                  {user.name}
                </h3>
                <StatusBadge value={currentRole} label={getRoleLabel(currentRole)} />
                <StatusBadge
                  value={user.isActive ? 'active' : 'inactive'}
                  label={user.isActive ? 'Active' : 'Inactive'}
                />
              </div>
              <p className="truncate font-body text-body-md text-light-on-surface-variant">
                {user.email}
              </p>
              <p className="font-body text-body-sm tabular-nums text-light-on-surface-muted">
                Joined {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-sm border border-light-outline p-4">
              <dt className="font-label text-label-md text-light-on-surface-muted">Assigned trainer</dt>
              <dd className="mt-1 font-body text-body-md text-light-on-surface">
                {user.assignedTrainer ? (
                  <>
                    <span className="font-medium">{user.assignedTrainer.name}</span>
                    <span className="block font-body text-body-sm text-light-on-surface-muted">
                      {user.assignedTrainer.email}
                    </span>
                    {user.assignedAt ? (
                      <span className="block font-body text-body-sm tabular-nums text-light-on-surface-muted">
                        Since {formatDate(user.assignedAt)}
                      </span>
                    ) : null}
                  </>
                ) : (
                  'No active trainer assignment'
                )}
              </dd>
            </div>

            <div className="rounded-sm border border-light-outline p-4">
              <dt className="font-label text-label-md text-light-on-surface-muted">Coaching activity</dt>
              <dd className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <span className="block font-headline text-headline-md tabular-nums text-light-on-surface">
                    {stats?.activeWorkoutPlans ?? 0}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-muted">Active plans</span>
                </div>
                <div>
                  <span className="block font-headline text-headline-md tabular-nums text-light-on-surface">
                    {stats?.totalWorkoutPlans ?? 0}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-muted">Total plans</span>
                </div>
                <div>
                  <span className="block font-headline text-headline-md tabular-nums text-light-on-surface">
                    {stats?.totalFeedback ?? 0}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-muted">Feedback</span>
                </div>
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-2 rounded-sm bg-light-surface-subtle p-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Private water, sleep, and exercise records are never exposed to administrators.
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-sm border border-light-outline p-4">
            <div className="space-y-1">
              <h4 className="font-title text-title-md text-light-on-surface">Account Role</h4>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Roles control what this account can access. Changing a role updates access
                immediately and clears assignments that no longer apply.
              </p>
            </div>

            {roleError ? <ErrorAlert message={roleError} /> : null}
            <InlineSuccess message={roleSuccess} />

            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <label className="flex flex-1 flex-col gap-1" htmlFor="account-role-select">
                <span className="field-label">Role</span>
                <select
                  id="account-role-select"
                  value={roleValue}
                  onChange={(event) => {
                    setRoleValue(event.target.value);
                    setConfirmRole(false);
                    setRoleError('');
                    setRoleSuccess('');
                  }}
                  className="select-base"
                  disabled={roleSaving}
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => setConfirmRole(true)}
                disabled={!roleChanged || roleSaving || confirmRole}
                className="btn-secondary"
              >
                Change Role
              </button>
            </div>

            {confirmRole && roleChanged ? (
              <div className="alert-error flex-col items-stretch gap-3">
                <p className="font-body text-body-sm">
                  Change role from <strong>{getRoleLabel(currentRole)}</strong> to{' '}
                  <strong>{getRoleLabel(roleValue)}</strong> for {user.name}? This takes effect
                  immediately.
                </p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setConfirmRole(false)}
                    className="btn-secondary !py-1.5"
                    disabled={roleSaving}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleRoleChange}
                    className="btn-danger !py-1.5"
                    disabled={roleSaving}
                  >
                    {roleSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : null}
                    {roleSaving ? 'Updating...' : 'Confirm Role Change'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
