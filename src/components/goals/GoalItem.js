'use client';

import { useState } from 'react';
import Menu from '@/components/ui/Menu';
import { STATUSES } from '@/lib/goals';
import styles from './Goals.module.css';

const MARKS = { not_started: '○', in_progress: '◐', completed: '✓' };

const formatDate = (value) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function GoalItem({ goal, busy, onStatus, actions }) {
  const [open, setOpen] = useState(false);
  const hasMore = goal.description || goal.notes;

  return (
    <li className={styles.goal} data-status={goal.status}>
      <span className={styles.mark} aria-hidden="true">
        {MARKS[goal.status]}
      </span>

      <div className={styles.body}>
        {hasMore ? (
          <button type="button" className={styles.title} aria-expanded={open} onClick={() => setOpen(!open)}>
            {goal.title} <span aria-hidden="true">{open ? '▴' : '▾'}</span>
          </button>
        ) : (
          <span className={styles.title}>{goal.title}</span>
        )}

        <div className={styles.meta}>
          <select
            className={styles.chip}
            aria-label={`Status of ${goal.title}`}
            value={goal.status}
            disabled={busy}
            onChange={(event) => onStatus(event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          {goal.targetDate && <span>by {formatDate(goal.targetDate)}</span>}
        </div>

        {open && (
          <div className={styles.details}>
            {goal.description && <p>{goal.description}</p>}
            {goal.notes && (
              <p>
                <strong>Notes</strong>
                <br />
                {goal.notes}
              </p>
            )}
          </div>
        )}
      </div>

      <Menu label={`Actions for ${goal.title}`} items={actions} />
    </li>
  );
}
