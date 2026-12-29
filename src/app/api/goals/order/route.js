import { goalOrder } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { reorderGoals } from '@/server/services/goals';

export const PUT = mutation(goalOrder, ({ body }) => reorderGoals(body));
