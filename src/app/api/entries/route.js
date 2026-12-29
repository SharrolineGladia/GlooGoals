import { newEntry } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { createEntry } from '@/server/services/entries';

export const POST = mutation(newEntry, ({ body }) => createEntry(body));
