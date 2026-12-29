import { connectDb } from '@/server/db';

// Public on purpose: it only says whether the database is reachable.
export async function GET() {
  try {
    const mongoose = await connectDb();
    await mongoose.connection.db.admin().ping();
    return Response.json({ database: 'ok' });
  } catch (error) {
    console.error('Health check failed:', error.message);
    return Response.json({ database: 'unavailable' }, { status: 503 });
  }
}
