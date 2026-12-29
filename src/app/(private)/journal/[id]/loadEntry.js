import { notFound } from 'next/navigation';
import { objectId } from '@/lib/schemas';
import { requireOwnerPage } from '@/server/auth';
import { getEntry } from '@/server/services/entries';

export async function loadEntry(params) {
  await requireOwnerPage();
  const { id } = await params;
  const entry = objectId.safeParse(id).success ? await getEntry(id) : null;
  return entry ?? notFound();
}
