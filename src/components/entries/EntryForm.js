'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { useSave } from '@/components/ui/useSave';
import { driveOriginalUrl } from '@/lib/drive';
import { ENTRY_LIMITS, parseTags } from '@/lib/journal';
import DetailsFields from './DetailsFields';
import { readDraft, removeDraft, writeDraft } from './drafts';
import MediaInput from './MediaInput';
import styles from './Entries.module.css';

const noSubscription = () => () => {};

function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Waits until it is in the browser, where today's date and drafts are known. */
export default function EntryForm(props) {
  const inBrowser = useSyncExternalStore(noSubscription, () => true, () => false);
  return inBrowser ? <Form {...props} /> : <p role="status">Turning the page…</p>;
}

const NO_DETAILS = {
  author: '',
  startedOn: '',
  finishedOn: '',
  rating: 0,
  status: '',
  progressNote: '',
  activityName: '',
};

function Form({ entry, categories, defaultCategoryId }) {
  const router = useRouter();
  const { save, busy, error } = useSave();
  const key = entry?.id ?? 'new';
  const base = entry?.updatedAt ?? '';

  const original = () => ({
    title: entry?.title ?? '',
    date: entry?.date ?? today(),
    categoryId: entry?.categoryId ?? defaultCategoryId ?? categories[0].id,
    content: entry?.content ?? '',
    tags: entry?.tags.join(', ') ?? '',
    links: entry?.links ?? [],
    details: entry?.details ?? NO_DETAILS,
    media:
      entry?.media.map(({ driveFileId, type, caption, role }) => ({
        link: driveOriginalUrl(driveFileId),
        type,
        caption,
        role,
      })) ?? [],
  });

  // A draft of an entry that has since changed elsewhere is out of date.
  const [draft] = useState(() => {
    const saved = readDraft(key);
    // spread over the empty form, in case the draft predates a newer field
    return saved?.base === base ? { ...original(), ...saved.values } : null;
  });
  const [values, setValues] = useState(() => draft ?? original());
  const [restored, setRestored] = useState(Boolean(draft));

  // takes the latest values, because adding media finishes after a short wait
  function change(patch) {
    setValues((current) => {
      const next = { ...current, ...(typeof patch === 'function' ? patch(current) : patch) };
      writeDraft(key, { base, values: next });
      return next;
    });
  }

  const kind = categories.find((category) => category.id === values.categoryId)?.defaultKind ?? 'general';

  const field = (name) => ({ value: values[name], onChange: (event) => change({ [name]: event.target.value }) });
  const changeLink = (index, patch) =>
    change({ links: values.links.map((link, i) => (i === index ? { ...link, ...patch } : link)) });

  function discard() {
    removeDraft(key);
    setValues(original());
    setRestored(false);
  }

  async function submit(event) {
    event.preventDefault();
    const body = {
      ...values,
      media: values.media.map((item) => (kind === 'book' ? item : { ...item, role: 'attachment' })),
      tags: parseTags(values.tags),
      links: values.links.filter((link) => link.url.trim()),
    };
    const saved = await save(entry ? 'PATCH' : 'POST', entry ? `/api/entries/${entry.id}` : '/api/entries', body, {
      refresh: false,
    });
    if (!saved) return;
    removeDraft(key);
    router.push(`/journal/${saved.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className={styles.page}>
      <h1>{entry ? 'Edit entry' : 'New entry'}</h1>

      {restored && (
        <p className={styles.notice} role="status">
          Your unsaved writing is back.{' '}
          <button type="button" className={styles.textButton} onClick={discard}>
            Discard it
          </button>
        </p>
      )}

      <label className="field">
        Title
        <input {...field('title')} maxLength={ENTRY_LIMITS.title} required />
      </label>

      <div className={styles.pair}>
        <label className="field">
          Date
          <input type="date" {...field('date')} required />
        </label>
        <label className="field">
          Category
          <select {...field('categoryId')}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <DetailsFields
        kind={kind}
        details={values.details}
        onChange={(patch) => change((current) => ({ details: { ...current.details, ...patch } }))}
      />

      <label className="field">
        {kind === 'book' ? 'Review and notes' : kind === 'learning' ? 'Notes and ideas learned' : 'What happened?'}
        <textarea className={styles.writing} rows={12} {...field('content')} maxLength={ENTRY_LIMITS.content} />
      </label>

      <MediaInput
        items={values.media}
        allowCover={kind === 'book'}
        onChange={(update) => change((current) => ({ media: update(current.media) }))}
      />

      <label className="field">
        Tags (separate with commas)
        <input {...field('tags')} placeholder="swimming, weekend" />
      </label>

      <fieldset className={styles.links}>
        <legend>Links</legend>
        {values.links.map((link, index) => (
          <div key={index} className={styles.linkRow}>
            <input
              aria-label={`Link ${index + 1} name`}
              placeholder="Name (optional)"
              value={link.label}
              maxLength={ENTRY_LIMITS.label}
              onChange={(event) => changeLink(index, { label: event.target.value })}
            />
            <input
              aria-label={`Link ${index + 1} address`}
              type="url"
              placeholder="https://"
              value={link.url}
              onChange={(event) => changeLink(index, { url: event.target.value })}
            />
            <button
              type="button"
              className={styles.textButton}
              onClick={() => change({ links: values.links.filter((_, i) => i !== index) })}
            >
              Remove
            </button>
          </div>
        ))}
        {values.links.length < ENTRY_LIMITS.links && (
          <button
            type="button"
            className={styles.textButton}
            onClick={() => change({ links: [...values.links, { label: '', url: '' }] })}
          >
            + Add a link
          </button>
        )}
      </fieldset>

      {error && <p role="alert" className="error">{error}</p>}

      <div className="actions">
        <Link className={styles.cancel} href={entry ? `/journal/${entry.id}` : '/journal'} onClick={() => removeDraft(key)}>
          Cancel
        </Link>
        <button type="submit" className="button primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save entry'}
        </button>
      </div>
    </form>
  );
}
