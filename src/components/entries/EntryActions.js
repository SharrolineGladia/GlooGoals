'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Dialog from '@/components/ui/Dialog';
import { useSave } from '@/components/ui/useSave';
import { removeDraft } from './drafts';
import ShareDialog from './ShareDialog';

export default function EntryActions({ id, title, shared }) {
  const router = useRouter();
  const { save, busy, error } = useSave();
  const [confirming, setConfirming] = useState(false);
  const [sharing, setSharing] = useState(false);

  async function remove() {
    if (!(await save('DELETE', `/api/entries/${id}`, undefined, { refresh: false }))) return;
    removeDraft(id);
    router.replace('/journal');
    router.refresh();
  }

  return (
    <div className="actions">
      <Link className="button" style={{ display: 'grid', placeItems: 'center', textDecoration: 'none' }} href={`/journal/${id}/edit`}>
        Edit
      </Link>
      <button type="button" className="button" onClick={() => setSharing(true)}>
        {shared ? 'Sharing: on' : 'Share'}
      </button>
      {sharing && <ShareDialog id={id} shared={shared} onClose={() => setSharing(false)} />}
      <button type="button" className="button" onClick={() => setConfirming(true)}>
        Delete
      </button>
      {confirming && (
        <Dialog title="Delete this entry?" onClose={() => setConfirming(false)}>
          <p>“{title}” will be removed permanently.</p>
          {error && <p role="alert" className="error">{error}</p>}
          <div className="actions">
            <button type="button" className="button" onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button type="button" className="button primary" disabled={busy} onClick={remove}>
              Delete
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
