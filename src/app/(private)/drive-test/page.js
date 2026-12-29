import { requireOwnerPage } from '@/server/auth';
import DriveTest from './DriveTest';

// TEMPORARY (Phase 1): delete this folder once Drive media has been checked.
export default async function DriveTestPage() {
  await requireOwnerPage();

  return <DriveTest />;
}
