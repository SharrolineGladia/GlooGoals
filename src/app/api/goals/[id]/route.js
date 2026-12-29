import { goalChanges } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { deleteGoal, updateGoal } from '@/server/services/goals';

export const PATCH = mutation(goalChanges, ({ id, body }) => updateGoal(id, body));

export const DELETE = mutation(null, ({ id }) => deleteGoal(id));
