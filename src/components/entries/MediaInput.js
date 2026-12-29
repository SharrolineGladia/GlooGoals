'use client';

import { useState } from 'react';
import { DriveImage } from '@/components/media/DriveMedia';
import { driveOriginalUrl, parseDriveId } from '@/lib/drive';
import { ENTRY_LIMITS } from '@/lib/journal';
import styles from './Entries.module.css';

/** Asks the server whether the file is public and what it is. */
async function inspect(link) {
  try {
    const response = await fetch('/api/media/inspect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ link }),
    });
    return response.ok ? await response.json() : {};
  } catch {
    return {};
  }
}

/** items: [{ link, type, caption, role }]. onChange receives an updater. */
export default function MediaInput({ items, onChange, allowCover }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]);

  async function add() {
    const links = text.split(/\s+/).filter(Boolean);
    const room = ENTRY_LIMITS.media - items.length;
    const good = links.filter(parseDriveId).slice(0, room);
    const notes = [];
    if (links.some((link) => !parseDriveId(link))) notes.push('Some of those were not Google Drive file links.');
    if (!good.length) return setMessages(notes);

    setBusy(true);
    const added = await Promise.all(
      good.map(async (link) => {
        const { access, type } = await inspect(link);
        if (access === 'restricted') {
          notes.push('A file is private. In Drive, set it to “Anyone with the link: Viewer”.');
        }
        if (!type) notes.push('Could not tell whether a file is a photo or a video, so please check it below.');
        return { link: driveOriginalUrl(parseDriveId(link)), type: type ?? 'image', caption: '', role: 'attachment' };
      }),
    );
    onChange((current) => [...current, ...added]);
    setMessages([...new Set(notes)]);
    setText('');
    setBusy(false);
  }

  const update = (index, patch) =>
    onChange((current) =>
      current.map((item, i) => {
        if (i === index) return { ...item, ...patch };
        // only one cover at a time
        return patch.role === 'cover' ? { ...item, role: 'attachment' } : item;
      }),
    );
  const remove = (index) => onChange((current) => current.filter((_, i) => i !== index));
  const move = (index, step) =>
    onChange((current) => {
      const next = [...current];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });

  return (
    <fieldset className={styles.links}>
      <legend>Photos and videos from Google Drive</legend>

      {items.map((item, index) => (
        <div key={`${item.link}-${index}`} className={styles.mediaRow}>
          <DriveImage id={parseDriveId(item.link)} alt="" width={300} className={styles.preview} />
          <div className={styles.mediaFields}>
            <select aria-label={`Type of item ${index + 1}`} value={item.type} onChange={(e) => update(index, { type: e.target.value })}>
              <option value="image">Photo</option>
              <option value="video">Video</option>
            </select>
            <input
              aria-label={`Caption of item ${index + 1}`}
              placeholder="Caption (optional)"
              value={item.caption}
              maxLength={ENTRY_LIMITS.caption}
              onChange={(e) => update(index, { caption: e.target.value })}
            />
            <div className={styles.mediaButtons}>
              {allowCover && (
                <label>
                  <input
                    type="checkbox"
                    checked={item.role === 'cover'}
                    onChange={(e) => update(index, { role: e.target.checked ? 'cover' : 'attachment' })}
                  />{' '}
                  Book cover
                </label>
              )}
              <button type="button" className={styles.textButton} disabled={index === 0} onClick={() => move(index, -1)}>
                Earlier
              </button>
              <button type="button" className={styles.textButton} disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                Later
              </button>
              <button type="button" className={styles.textButton} onClick={() => remove(index)}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}

      <div className={styles.linkRow}>
        <input
          aria-label="Drive links"
          placeholder="Paste one or more Drive links"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="button" disabled={busy || !text.trim()} onClick={add}>
          {busy ? 'Checking…' : 'Add'}
        </button>
      </div>
      {messages.map((message) => (
        <p key={message} role="alert" className="error">
          {message}
        </p>
      ))}
    </fieldset>
  );
}
