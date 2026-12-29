'use client';

import { useState } from 'react';
import { removeAllDrafts } from '@/components/entries/drafts';
import styles from './SignOut.module.css';

export default function SignOut() {
  const [error, setError] = useState('');

  async function signOut(path) {
    setError('');
    const response = await fetch(path, { method: 'POST' }).catch(() => null);
    // 401 means the session had already ended, which is the goal anyway.
    // Unsaved writing must not stay behind on this device.
    // A full load, so private pages are not kept in the browser after signing out.
    if (response?.ok || response?.status === 401) {
      removeAllDrafts();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      return window.location.assign('/login');
    }
    setError('Could not sign out. Try again.');
  }

  return (
    <section>
      <h2>Sign out</h2>
      <div className={styles.buttons}>
        <button type="button" className={styles.button} onClick={() => signOut('/api/auth/logout')}>
          Sign out
        </button>
        <button type="button" className={styles.button} onClick={() => signOut('/api/auth/logout-all')}>
          Sign out of all devices
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
