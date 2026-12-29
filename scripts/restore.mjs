// Puts a backup into a database. Run:
//   npm run restore -- backups/<folder> <database-name> [--replace]
// The database name is required, so your live data is never chosen by accident.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import mongoose from 'mongoose';

const { EJSON } = mongoose.mongo.BSON;
const [folder, dbName, flag] = process.argv.slice(2);
if (!folder || !dbName) {
  console.error('Usage: npm run restore -- backups/<folder> <database-name> [--replace]');
  process.exit(1);
}
if (!process.env.MONGODB_URI) process.loadEnvFile(new URL('../.env.local', import.meta.url));

await mongoose.connect(process.env.MONGODB_URI, { dbName, autoIndex: false });
const db = mongoose.connection.db;
const files = readdirSync(folder).filter((file) => file.endsWith('.json'));
const existing = await db.listCollections().toArray();

if (existing.length && flag !== '--replace') {
  console.error(`"${dbName}" is not empty. Add --replace to overwrite it.`);
  process.exit(1);
}

for (const file of files) {
  const name = file.slice(0, -'.json'.length);
  const documents = EJSON.parse(readFileSync(join(folder, file), 'utf8'), { relaxed: false });
  await db.collection(name).deleteMany({});
  if (documents.length) await db.collection(name).insertMany(documents);
  console.log(`${name}: ${documents.length}`);
}

console.log(`Restored into "${dbName}". Indexes are rebuilt when the app next uses it.`);
await mongoose.disconnect();
