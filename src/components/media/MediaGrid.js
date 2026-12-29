'use client';

import { useState } from 'react';
import { DriveImage } from './DriveMedia';
import Lightbox from './Lightbox';
import styles from './Media.module.css';

export function Tile({ item, onOpen, label }) {
  return (
    <button type="button" className={styles.tile} onClick={onOpen} aria-label={label}>
      <DriveImage id={item.driveFileId} alt="" width={600} className={styles.thumb} />
      {item.type === 'video' && (
        <span className={styles.play} aria-hidden="true">
          ▶
        </span>
      )}
    </button>
  );
}

export default function MediaGrid({ items }) {
  const [open, setOpen] = useState(null);

  return (
    <>
      <ul className={items.length === 1 ? styles.single : styles.grid}>
        {items.map((item, index) => (
          <li key={item.id}>
            <Tile
              item={item}
              label={`${item.type === 'video' ? 'Play' : 'View'} ${item.caption || `item ${index + 1}`}`}
              onOpen={() => setOpen(index)}
            />
            {item.caption && <p className={styles.caption}>{item.caption}</p>}
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
