import { mutation } from '@/server/api';
import { createShare, revokeShare } from '@/server/services/sharing';

export const POST = mutation(null, ({ id }) => createShare(id));

export const DELETE = mutation(null, ({ id }) => revokeShare(id));
