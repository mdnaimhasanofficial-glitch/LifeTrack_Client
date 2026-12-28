import { useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { ErrorAlert, InlineSuccess } from '../../components/common/PageState.jsx';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from '../../utils/constants.js';
import { formatDate, formatNumber } from '../../utils/format.js';
import { getRoleLabel, normalizeRole } from '../../utils/roles.js';

export default function Profile() {
  const { user, role, updateUser } = useAuth();
  const currentRole = role || normalizeRole(user);
  const isRegularUser = currentRole === 'user';
  const [name, setName] = useState(user?.name || '');
  const [waterGoal, setWaterGoal] = useState(String(user?.waterGoal ?? 2000));
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const [photoError, setPhotoError] = useState('');
  const [photoSuccess, setPhotoSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const trimmedName = name.trim();
    const parsedGoal = Number(waterGoal);

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setFormError('Full name must be between 2 and 60 characters long.');
      return;
    }

    if (isRegularUser) {
      if (!Number.isFinite(parsedGoal) || !Number.isInteger(parsedGoal)) {
        setFormError('Daily water goal must be a whole number.');
        return;
      }

      if (parsedGoal < 500 || parsedGoal > 6000) {
        setFormError('Daily water goal must be between 500 ml and 6,000 ml.');
        return;
      }
    }

    setSaving(true);

    try {
      const payload = { name: trimmedName };

      if (isRegularUser) {
        payload.waterGoal = parsedGoal;
      }

      const response = await api.patch('/users/me', payload);
      const updatedUser = response.data.data.user;
      updateUser(updatedUser);
      setName(updatedUser.name);
      setWaterGoal(String(updatedUser.waterGoal));
      setFormSuccess('Profile updated successfully.');
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError, 'Could not update your profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];

    setPhotoError('');
    setPhotoSuccess('');

    if (!file) {
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setPhotoError('Please choose a JPG, PNG, or WebP image.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setPhotoError('Image must be 5 MB or smaller.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);

    try {
      const response = await api.patch('/users/me/profile-image', formData);
      updateUser(response.data.data.user);
      setPhotoSuccess('Profile image updated successfully.');
    } catch (requestError) {
      setPhotoError(getApiErrorMessage(requestError, 'Could not upload your profile image.'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="mx-auto flex w-full max-w-[800px] flex-col gap-6">
      {/* Profile summary */}
      <section className="card flex flex-col gap-5 p-6" aria-label="Profile summary">
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <Avatar user={user} size="lg" />

          <div className="flex min-w-0 flex-col items-center gap-1.5 text-center sm:items-start sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="max-w-full truncate font-headline text-headline-md text-light-on-surface">
                {user.name}
              </h2>
              <StatusBadge value={currentRole} label={getRoleLabel(currentRole)} />
            </div>
            <p className="max-w-full truncate font-body text-body-md text-light-on-surface-muted">
              {user.email}
            </p>
            {isRegularUser ? (
              <p className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                Daily Water Goal: {formatNumber(user.waterGoal)} ml
              </p>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Member since {formatDate(user.createdAt)}
              </p>
            )}
          </div>

          <div className="flex w-full flex-col items-center gap-2 sm:ml-auto sm:w-auto sm:items-end">
            <input
              ref={fileInputRef}
              id="profile-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              disabled={uploading}
              className="peer sr-only"
            />
            <label
              htmlFor="profile-photo-input"
              className={`btn-secondary w-full max-w-[240px] sm:w-auto ${
                uploading ? 'pointer-events-none opacity-60' : ''
              } peer-focus-visible:ring-2 peer-focus-visible:ring-soft-green peer-focus-visible:ring-offset-2`}
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Camera className="h-4 w-4" aria-hidden="true" />
              )}
              {uploading ? 'Uploading...' : 'Change photo'}
            </label>
            <span className="text-center font-body text-label-sm text-light-on-surface-muted sm:text-right">
              JPG, PNG or WebP · up to 5 MB
            </span>
          </div>
        </div>

        {photoError ? <ErrorAlert message={photoError} /> : null}
        <InlineSuccess message={photoSuccess} />
      </section>

      {/* Account settings */}
      <section className="card flex flex-col gap-5 p-6" aria-labelledby="account-settings-heading">
        <header className="flex flex-col gap-1">
          <h2 id="account-settings-heading" className="font-title text-title-md text-light-on-surface">
            Account Settings
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            {isRegularUser
              ? 'Update your personal details and daily hydration target.'
              : 'Update your personal details. Your email, role, and account status are managed by an administrator.'}
          </p>
        </header>

        {formError ? <ErrorAlert message={formError} /> : null}
        {formSuccess ? (
          <div className="alert-success" role="status">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm">{formSuccess}</span>
          </div>
        ) : null}

        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1">
            <span className="field-label">Full name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              maxLength={60}
              className="input-base"
              required
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="field-label">Email</span>
            <input
              type="email"
              value={user.email}
              readOnly
              aria-readonly="true"
              title="Email cannot be changed"
              className="input-base cursor-not-allowed border-light-outline bg-light-surface-subtle text-light-on-surface-muted focus:border-light-outline focus:ring-0"
            />
          </label>

          {isRegularUser ? (
            <label className="flex flex-col gap-1">
              <span className="field-label">Daily water goal (ml)</span>
              <input
                type="number"
                min="500"
                max="6000"
                step="100"
                inputMode="numeric"
                value={waterGoal}
                onChange={(event) => setWaterGoal(event.target.value)}
                className="input-base tabular-nums"
                required
              />
            </label>
          ) : null}

          <div className="flex justify-end pt-1">
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {saving ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
