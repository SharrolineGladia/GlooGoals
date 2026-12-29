import Navigation from '@/components/layout/Navigation';
import { requireOwnerPage } from '@/server/auth';
import styles from './layout.module.css';

export default async function PrivateLayout({ children }) {
  await requireOwnerPage();

  return (
    <>
      <Navigation />
      <main className={styles.main}>{children}</main>
    </>
  );
}
