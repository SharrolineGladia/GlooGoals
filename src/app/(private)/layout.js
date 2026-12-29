import Navigation from '@/components/layout/Navigation';
import styles from './layout.module.css';

// Login protection is added here in Phase 2.
export default function PrivateLayout({ children }) {
  return (
    <>
      <Navigation />
      <main className={styles.main}>{children}</main>
    </>
  );
}
