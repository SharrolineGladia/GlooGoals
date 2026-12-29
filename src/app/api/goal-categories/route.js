import { newCategory } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { addStarterCategories, createCategory } from '@/server/services/goals';

export const POST = mutation(newCategory, ({ body }) =>
  body.starter ? addStarterCategories(body.year) : createCategory(body),
);
