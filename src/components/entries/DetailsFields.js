import { DETAIL_STATUSES, ENTRY_LIMITS } from '@/lib/journal';
import styles from './Entries.module.css';

/** The extra fields for a book, learning topic, project or activity. */
export default function DetailsFields({ kind, details, onChange }) {
  const bind = (name) => ({
    value: details[name],
    onChange: (event) => onChange({ [name]: event.target.value }),
  });
  const text = (name, label) => (
    <label className="field">
      {label}
      <input {...bind(name)} maxLength={ENTRY_LIMITS.label} />
    </label>
  );
  const status = (
    <label className="field">
      Status
      <select {...bind('status')}>
        <option value="">Not set</option>
        {DETAIL_STATUSES.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );

  if (kind === 'book') {
    return (
      <div className={styles.pair}>
        {text('author', 'Author')}
        <label className="field">
          Started
          <input type="date" {...bind('startedOn')} />
        </label>
        <label className="field">
          Finished
          <input type="date" {...bind('finishedOn')} />
        </label>
        <label className="field">
          Rating
          <select value={details.rating} onChange={(event) => onChange({ rating: Number(event.target.value) })}>
            <option value={0}>Not rated</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {'★'.repeat(n)}
              </option>
            ))}
          </select>
        </label>
      </div>
    );
  }
  if (kind === 'learning') {
    return (
      <div className={styles.pair}>
        {status}
        {text('progressNote', 'Where are you with it?')}
      </div>
    );
  }
  if (kind === 'project') return <div className={styles.pair}>{status}</div>;
  if (kind === 'activity') return text('activityName', 'Activity (swimming, gym, travel…)');
  return null;
}
