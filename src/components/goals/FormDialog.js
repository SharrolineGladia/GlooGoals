'use client';

import Dialog from '@/components/ui/Dialog';
import { useSave } from './useSave';

/**
 * A dialog that saves one change and closes. toRequest turns the form's values
 * into [method, url, body].
 */
export default function FormDialog({ title, submitLabel, toRequest, onClose, children }) {
  const { save, busy, error } = useSave();

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (await save(...toRequest(values))) onClose();
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit}>
        {children}
        {error && <p role="alert" className="error">{error}</p>}
        <div className="actions">
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button primary" disabled={busy}>
            {submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
