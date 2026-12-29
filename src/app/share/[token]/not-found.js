import styles from './share.module.css';

export default function SharedEntryMissing() {
  return (
    <main className={styles.main}>
      <h1>This link is no longer available</h1>
      <p>It may have been turned off by the person who shared it.</p>
    </main>
  );
}
