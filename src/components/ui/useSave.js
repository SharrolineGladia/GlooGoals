'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

/**
 * Sends a change to the server, then reloads the page data. save() resolves to
 * the server's reply, or false if nothing was saved.
 */
export function useSave() {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState('');

  async function save(method, url, body, { refresh = true } = {}) {
    setSending(true);
    setError('');
    try {
      const response = await fetch(url, {
        method,
        headers: body && { 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
      });
      if (response.status === 401) {
        // A full load, so private pages are not kept after the session ends.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign('/login');
        return false;
      }
      if (!response.ok) {
        setError((await response.json().catch(() => ({}))).error ?? 'That did not save. Please try again.');
        startRefresh(() => router.refresh()); // show what is really stored
        return false;
      }
      if (refresh) startRefresh(() => router.refresh());
      return await response.json();
    } catch {
      setError('Could not reach the server. Check your connection.');
      return false;
    } finally {
      setSending(false);
    }
  }

  return { save, busy: sending || refreshing, error };
}
