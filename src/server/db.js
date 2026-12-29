import mongoose from 'mongoose';

// Serverless functions are reused between requests, so keep one connection
// per instance instead of opening a new one each time.
const cache = (globalThis.mongooseCache ??= { promise: null });

export function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  cache.promise ??= mongoose
    .connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
    .catch((error) => {
      cache.promise = null; // let the next request try again
      throw error;
    });

  return cache.promise;
}
