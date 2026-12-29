import { z } from 'zod';
import { LIMITS, STATUSES } from './goals';

const id = z.string().regex(/^[a-f0-9]{24}$/i, 'Unknown item.');
const year = z.number().int().min(2000).max(2100);
const name = z.string().trim().min(1, 'Give it a name.').max(LIMITS.name);
const text = z.string().trim().max(LIMITS.text);
const date = z.union([z.literal(''), z.iso.date('Choose a valid date.')]);

const goalFields = {
  title: z.string().trim().min(1, 'Give your goal a title.').max(LIMITS.title),
  description: text,
  notes: text,
  targetDate: date,
  status: z.enum(STATUSES.map((s) => s.value)),
  categoryId: id,
};

export const newCategory = z.union([
  z.strictObject({ year, starter: z.literal(true) }),
  z.strictObject({ year, name }),
]);
export const renameCategory = z.strictObject({ name });
export const removeCategory = z.strictObject({ moveTo: id.optional(), deleteGoals: z.boolean().optional() });
export const categoryOrder = z.strictObject({ year, ids: z.array(id).max(200) });

export const newGoal = z.strictObject(goalFields).partial().required({ title: true, categoryId: true });
export const goalChanges = z.strictObject(goalFields).partial();
export const goalOrder = z.strictObject({ categoryId: id, ids: z.array(id).max(500) });

export const objectId = id;
