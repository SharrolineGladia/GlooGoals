import { isOwner } from '@/server/auth';
import { exportData } from '@/server/services/export';

export async function GET() {
  if (!(await isOwner())) return Response.json({ error: 'Not logged in' }, { status: 401 });

  return new Response(JSON.stringify(await exportData(), null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="gloogoals-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
