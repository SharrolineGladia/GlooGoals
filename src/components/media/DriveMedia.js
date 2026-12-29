'use client';

import { useState } from 'react';
import { driveImageUrl, driveOriginalUrl, driveVideoUrl } from '@/lib/drive';
import styles from './Media.module.css';

/** A picture from Drive: the photo itself, or a video's preview frame. */
export function DriveImage({ id, alt, width = 1600, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <span className={`${styles.missing} ${className}`}>Can’t load this file from Drive</span>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- Drive serves the sized picture
    <img
      className={className}
      src={driveImageUrl(id, width)}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export function DriveVideo({ id, title }) {
  return (
    <iframe
      className={styles.video}
      src={driveVideoUrl(id)}
      title={title}
      allow="fullscreen"
      referrerPolicy="no-referrer"
      loading="lazy"
    />
  );
}

export function OpenInDrive({ id }) {
  return (
    <a className={styles.open} href={driveOriginalUrl(id)} target="_blank" rel="noopener noreferrer">
      Open in Drive
    </a>
  );
}
