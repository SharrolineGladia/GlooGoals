import { categoryOrder } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { reorderCategories } from '@/server/services/goals';

export const PUT = mutation(categoryOrder, ({ body }) => reorderCategories(body));
