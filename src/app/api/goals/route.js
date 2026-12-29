import { newGoal } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { createGoal } from '@/server/services/goals';

export const POST = mutation(newGoal, ({ body }) => createGoal(body));
