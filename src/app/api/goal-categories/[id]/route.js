import { removeCategory, renameCategory as renameSchema } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { deleteCategory, renameCategory } from '@/server/services/goals';

export const PATCH = mutation(renameSchema, ({ id, body }) => renameCategory(id, body.name));

export const DELETE = mutation(removeCategory, ({ id, body }) => deleteCategory(id, body));
