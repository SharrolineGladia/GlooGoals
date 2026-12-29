import { entryChanges } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { deleteEntry, updateEntry } from '@/server/services/entries';

export const PATCH = mutation(entryChanges, ({ id, body }) => updateEntry(id, body));

export const DELETE = mutation(null, ({ id }) => deleteEntry(id));
