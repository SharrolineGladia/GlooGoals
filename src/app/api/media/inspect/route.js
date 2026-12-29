import { driveLink } from '@/lib/schemas';
import { mutation } from '@/server/api';
import { inspectDriveFile } from '@/server/services/drive';

export const POST = mutation(driveLink, ({ body }) => inspectDriveFile(body.link));
