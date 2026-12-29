import { renameCategory as nameOnly } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { deleteCategory, renameCategory } from '@/server/services/categories';

export const PATCH = mutation(nameOnly, ({ id, body }) => renameCategory(id, body.name));

export const DELETE = mutation(null, ({ id }) => deleteCategory(id));
