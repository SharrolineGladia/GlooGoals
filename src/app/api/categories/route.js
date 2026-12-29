import { renameCategory as nameOnly } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { createCategory } from '@/server/services/categories';

export const POST = mutation(nameOnly, ({ body }) => createCategory(body));
