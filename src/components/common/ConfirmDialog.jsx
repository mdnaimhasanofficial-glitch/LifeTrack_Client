import { Loader2 } from 'lucide-react';
import Modal from './Modal.jsx';

/**
 * Reusable confirmation dialog for destructive or significant actions.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onClose,
}) {
  const confirmClass = tone === 'danger' ? 'btn-danger' : 'btn-primary';

  return (
    <Modal open={open} title={title} description={description} onClose={onClose}>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm} className={confirmClass} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {loading ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
