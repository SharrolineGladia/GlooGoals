'use client';

import { useState } from 'react';
import { useSave } from '@/components/ui/useSave';
import styles from './Categories.module.css';

export default function Profile({ profile }) {
  const { save, busy, error } = useSave();
  const [saved, setSaved] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaved(false);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (await save('PATCH', '/api/settings', values)) setSaved(true);
  }

  return (
    <section className={styles.section}>
      <h2>Your welcome</h2>
      <form onSubmit={submit} onChange={() => setSaved(false)}>
        <label className="field">
          Your name
          <input name="displayName" defaultValue={profile.displayName} maxLength={120} />
        </label>
        <label className="field">
          A line about this journal
          <textarea name="intro" rows={2} defaultValue={profile.intro} maxLength={500} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit" className="button" disabled={busy}>
          Save
        </button>
        {saved && <span role="status"> Saved</span>}
      </form>
    </section>
  );
}
