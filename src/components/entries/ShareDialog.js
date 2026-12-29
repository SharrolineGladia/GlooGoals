'use client';

import { useState } from 'react';
import Dialog from '@/components/ui/Dialog';
import { useSave } from '@/components/ui/useSave';

export default function ShareDialog({ id, shared, onClose }) {
  const { save, busy, error } = useSave();
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const url = `/api/entries/${id}/share`;

  async function create() {
    const result = await save('POST', url);
    if (result) {
      setLink(`${window.location.origin}/share/${result.token}`);
      setCopied(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
  }

  return (
    <Dialog title="Share this entry" onClose={onClose}>
      <p>Anyone with the link can read this entry, and only this entry.</p>
      <p>
        <strong>Photos and videos:</strong> turning sharing off does not close their Google Drive links. To do that,
        change the file back to “Restricted” in Drive.
      </p>

      {link && (
        <label className="field">
          Copy it now. It cannot be shown again.
          <input readOnly value={link} onFocus={(event) => event.target.select()} />
        </label>
      )}
      {!link && shared && <p>A link is active. Making a new one stops the old one.</p>}
      {error && <p role="alert" className="error">{error}</p>}

      <div className="actions">
        {(shared || link) && (
          <button
            type="button"
            className="button"
            disabled={busy}
            onClick={async () => (await save('DELETE', url)) && onClose()}
          >
            Turn off sharing
          </button>
        )}
        {link ? (
          <button type="button" className="button primary" onClick={copy}>
            {copied ? 'Copied' : 'Copy link'}
          </button>
        ) : (
          <button type="button" className="button primary" disabled={busy} onClick={create}>
            {shared ? 'Make a new link' : 'Create link'}
          </button>
        )}
        <button type="button" className="button" onClick={onClose}>
          Close
        </button>
      </div>
    </Dialog>
  );
}
