'use client';

import { useEffect, useRef } from 'react';
import { DriveImage, DriveVideo, OpenInDrive } from './DriveMedia';
import styles from './Media.module.css';

/** One photo or video, large. Arrow keys move through `items`. */
export default function Lightbox({ items, index, onIndex, onClose, footer }) {
  const ref = useRef(null);
  const item = items[index];

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const step = (by) => onIndex((index + by + items.length) % items.length);

  return (
    <dialog
      ref={ref}
      className={styles.lightbox}
      aria-label={item.caption || 'Photo or video'}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
      }}
    >
      <div className={styles.stage}>
        {item.type === 'video' ? (
          <DriveVideo key={item.driveFileId} id={item.driveFileId} title={item.caption || 'Video'} />
        ) : (
          <DriveImage key={item.driveFileId} id={item.driveFileId} alt={item.caption} className={styles.large} />
        )}
      </div>
      {item.caption && <p>{item.caption}</p>}
      {footer?.(item)}
      <div className={styles.controls}>
        {items.length > 1 && (
          <>
            <button type="button" className="button" onClick={() => step(-1)}>
              ← Previous
            </button>
            <button type="button" className="button" onClick={() => step(1)}>
              Next →
            </button>
          </>
        )}
        <OpenInDrive id={item.driveFileId} />
        <button type="button" className="button" onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  );
}
