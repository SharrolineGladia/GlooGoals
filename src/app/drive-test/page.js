'use client';

// TEMPORARY (Phase 1): checks that Drive media displays on the deployed site.
// Delete this folder once it has been tested on phone and laptop.

import { useState } from 'react';
import { driveImageUrl, driveOriginalUrl, driveVideoUrl, parseDriveId } from '@/lib/drive';
import styles from './page.module.css';

function Tester({ label, render }) {
  const [link, setLink] = useState('');
  const id = parseDriveId(link);

  return (
    <section>
      <label>
        {label} link
        <input className={styles.input} value={link} onChange={(e) => setLink(e.target.value)} />
      </label>
      {link && !id && <p>That does not look like a Drive file link.</p>}
      {id && (
        <>
          {render(id)}
          <p>
            <a href={driveOriginalUrl(id)} target="_blank" rel="noreferrer">
              Open in Drive
            </a>
          </p>
        </>
      )}
    </section>
  );
}

export default function DriveTestPage() {
  return (
    <main className={styles.main}>
      <h1>Drive media test</h1>
      <p>Set each file to “Anyone with the link: Viewer”, then open this page signed out of Google.</p>
      <Tester
        label="Photo"
        render={(id) => (
          // eslint-disable-next-line @next/next/no-img-element -- Drive media is shown directly
          <img className={styles.media} src={driveImageUrl(id)} alt="Test from Drive" referrerPolicy="no-referrer" />
        )}
      />
      <Tester
        label="Video"
        render={(id) => (
          <iframe className={styles.video} src={driveVideoUrl(id)} title="Test video from Drive" allow="fullscreen" />
        )}
      />
    </main>
  );
}
