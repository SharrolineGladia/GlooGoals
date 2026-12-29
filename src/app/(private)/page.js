import Link from 'next/link';
import EntryCard from '@/components/entries/EntryCard';
import entryStyles from '@/components/entries/Entries.module.css';
import PhotoStrip from '@/components/home/PhotoStrip';
import styles from '@/components/home/Home.module.css';
import { requireOwnerPage } from '@/server/auth';
import { GOALS_YEAR, getHomeSummary } from '@/server/services/home';

export const metadata = { title: 'Home' };

export default async function HomePage() {
  await requireOwnerPage();
  const { profile, entries, entryCount, progress, goals, photos, mediaCount } = await getHomeSummary();

  return (
    <div className={styles.page}>
      <header>
        <h1>Welcome back{profile.displayName && `, ${profile.displayName}`}</h1>
        <p>{profile.intro || 'What would you like to remember today?'}</p>
        <p className={styles.actions}>
          <Link href="/journal/new" className={`button primary ${entryStyles.write}`}>
            Write an entry
          </Link>
          <Link href={`/goals/${GOALS_YEAR}`} className={`button ${entryStyles.write}`}>
            Add or update a goal
          </Link>
        </p>
        <p className={styles.stats}>
          {entryCount} {entryCount === 1 ? 'entry' : 'entries'} · {mediaCount} {mediaCount === 1 ? 'photo or video' : 'photos and videos'} ·{' '}
          {progress.completed}{' '}
          of {progress.total} goals completed
        </p>
      </header>

      <section>
        <h2 className={styles.heading}>Recent entries</h2>
        {entries.length === 0 && <p>Your first memory will appear here.</p>}
        <ul className={entryStyles.list}>
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </ul>
      </section>

      {photos.length > 0 && (
        <section>
          <h2 className={styles.heading}>Recent memories</h2>
          <PhotoStrip items={photos} />
          <Link href="/memories">All memories</Link>
        </section>
      )}

      <section>
        <h2 className={styles.heading}>Goals for {GOALS_YEAR}</h2>
        {progress.total > 0 && (
          <progress className={styles.bar} value={progress.completed} max={progress.total} aria-label="Goals completed" />
        )}
        <ul className={styles.goals}>
          {goals.map((goal) => (
            <li key={goal.id}>
              {goal.title}
              {goal.status === 'in_progress' && <span> · in progress</span>}
            </li>
          ))}
        </ul>
        <Link href={`/goals/${GOALS_YEAR}`}>See all goals</Link>
      </section>
    </div>
  );
}
