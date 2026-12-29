import { newJournalCategory } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { createCategory } from '@/server/services/categories';

export const POST = mutation(newJournalCategory, ({ body }) => createCategory(body));
