'use client';

import { useState } from 'react';
import Lightbox from '@/components/media/Lightbox';
import { Tile } from '@/components/media/MediaGrid';
import media from '@/components/media/Media.module.css';
import Link from 'next/link';

export default function PhotoStrip({ items }) {
  const [open, setOpen] = useState(null);

  return (
    <>
      <ul className={media.grid}>
        {items.map((item, index) => (
          <li key={item.id}>
            <Tile item={item} onOpen={() => setOpen(index)} label={`View ${item.caption || item.entryTitle}`} />
          </li>
        ))}
      </ul>
      {open !== null && (
        <Lightbox
          items={items}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          footer={(item) => (
            <p>
              From <Link href={`/journal/${item.entryId}`}>{item.entryTitle}</Link>
            </p>
          )}
        />
      )}
    </>
  );
}
