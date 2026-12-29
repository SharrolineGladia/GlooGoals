// Saves every collection to backups/<date-time>/. Run: npm run backup
// Photos and videos are not included: download your GlooGoals Drive folder too.
import { mkdirSync, writeFileSync } from 'node:fs';
import mongoose from 'mongoose';

const { EJSON } = mongoose.mongo.BSON;
if (!process.env.MONGODB_URI) process.loadEnvFile(new URL('../.env.local', import.meta.url));

await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });
const db = mongoose.connection.db;
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const folder = new URL(`../backups/${stamp}/`, import.meta.url);
mkdirSync(folder, { recursive: true });

for (const { name } of await db.listCollections().toArray()) {
  if (name === 'loginattempts') continue;
  const documents = await db.collection(name).find().toArray();
  // canonical form keeps ids and dates exact
  writeFileSync(new URL(`${name}.json`, folder), EJSON.stringify(documents, undefined, 2, { relaxed: false }));
  console.log(`${name}: ${documents.length}`);
}

console.log(`Saved to backups/${stamp}`);
await mongoose.disconnect();
