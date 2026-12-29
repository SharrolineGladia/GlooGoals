import { profile } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { updateProfile } from '@/server/services/settings';

export const PATCH = mutation(profile, ({ body }) => updateProfile(body));
