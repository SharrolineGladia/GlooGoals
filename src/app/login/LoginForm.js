'use client';

import { useState } from 'react';
import styles from './LoginForm.module.css';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const password = new FormData(event.currentTarget).get('password');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      // A full load, so no cached pages from before login remain.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (response.ok) return window.location.assign('/');
      setError((await response.json()).error);
    } catch {
      setError('Could not reach the server. Try again.');
    }
    setBusy(false);
  }

  return (
    <main className={styles.main}>
      <h1>GlooGoals</h1>
      <p>Your private journal.</p>
      <form onSubmit={submit} className={styles.form}>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Opening…' : 'Open my journal'}
        </button>
      </form>
    </main>
  );
}
