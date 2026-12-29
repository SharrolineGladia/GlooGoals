import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newEntry } from '@/lib/schemas';
import Media from '@/server/models/Media';
import * as categories from '@/server/services/categories';
import { inspectDriveFile } from '@/server/services/drive';
import * as entries from '@/server/services/entries';
import { exportData } from '@/server/services/export';
import { getHomeSummary } from '@/server/services/home';
import { listMedia } from '@/server/services/media';
import * as sharing from '@/server/services/sharing';

const ID = 'abcdefghij0123456789';
const item = (n, extra = {}) => ({ driveFileId: `${ID}${n}`, type: 'image', caption: '', role: 'attachment', ...extra });
let mongo;
let byName;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('media');
});

beforeEach(async () => {
  await categories.listCategories();
  for (const collection of Object.values(mongoose.connection.collections)) await collection.deleteMany({});
  byName = Object.fromEntries((await categories.listCategories()).map((c) => [c.name, c.id]));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

const add = async (title, extra = {}) =>
  (await entries.createEntry({ title, date: '2027-01-15', categoryId: byName['Daily Life'], ...extra })).id;

describe('media', () => {
  it('turns a pasted link into an id and rejects other links', () => {
    const base = { title: 'x', date: '2027-01-01', categoryId: 'a'.repeat(24) };
    const ok = newEntry.parse({ ...base, media: [{ link: `https://drive.google.com/file/d/${ID}/view`, type: 'video' }] });
    expect(ok.media[0]).toEqual({ driveFileId: ID, type: 'video', caption: '', role: 'attachment' });
    expect(newEntry.safeParse({ ...base, media: [{ link: 'https://evil.test/a.jpg', type: 'image' }] }).success).toBe(false);
    expect(newEntry.safeParse({ ...base, media: [{ driveFileId: ID, type: 'image' }] }).success).toBe(false);
  });

  it('is saved in order, replaced on edit and removed with the entry', async () => {
    const id = await add('Trip', { media: [item(1), item(2)] });
    await entries.updateEntry(id, { media: [item(2), item(3)] });
    expect((await entries.getEntry(id)).media.map((m) => m.driveFileId)).toEqual([`${ID}2`, `${ID}3`]);
    await entries.updateEntry(id, { title: 'Renamed' }); // media untouched
    expect(await Media.countDocuments()).toBe(2);
    await entries.deleteEntry(id);
    expect(await Media.countDocuments()).toBe(0);
  });

  it('appears once in memories, without covers, and can be filtered', async () => {
    await add('Book', { categoryId: byName.Reading, media: [item(1, { role: 'cover' }), item(2)] });
    await add('Trip', { categoryId: byName.Travel, date: '2027-03-01', media: [item(3)] });
    expect((await listMedia()).items.map((m) => m.entryTitle)).toEqual(['Trip', 'Book']);
    expect((await listMedia({ categoryId: byName.Travel })).total).toBe(1);
    expect((await listMedia({ to: '2027-02-01' })).items[0].driveFileId).toBe(`${ID}2`);
    expect((await getHomeSummary()).mediaCount).toBe(2);
  });
});

describe('collections', () => {
  it('are journal entries filtered by kind, stored once', async () => {
    await add('Dune', { categoryId: byName.Reading, details: { author: 'Herbert', rating: 5 } });
    await add('Ordinary day');
    const books = (await entries.listEntries({ kind: 'book' })).entries;
    expect(books).toHaveLength(1);
    expect(books[0].details).toMatchObject({ author: 'Herbert', rating: 5 });
    expect((await entries.listEntries()).total).toBe(2);
  });
});

describe('sharing', () => {
  it('shows only that entry, without private fields', async () => {
    const id = await add('Shared', { tags: ['secret'], media: [item(1)] });
    await add('Private');
    const { token } = await sharing.createShare(id);
    const shared = await sharing.getSharedEntry(token);
    expect(shared.title).toBe('Shared');
    expect(Object.keys(shared).sort()).toEqual(['content', 'date', 'links', 'media', 'title']);
    expect(shared.media).toHaveLength(1);
    expect((await entries.getEntry(id)).shared).toBe(true);
  });

  it('stores no usable token, and ends old or revoked links', async () => {
    const id = await add('Shared');
    const first = (await sharing.createShare(id)).token;
    const raw = await mongoose.connection.collection('entries').findOne({});
    expect(JSON.stringify(raw)).not.toContain(first);
    const second = (await sharing.createShare(id)).token;
    expect(await sharing.getSharedEntry(first)).toBeNull();
    expect(await sharing.getSharedEntry(second)).not.toBeNull();
    await sharing.revokeShare(id);
    expect(await sharing.getSharedEntry(second)).toBeNull();
  });

  it('allows many unshared entries and rejects malformed tokens', async () => {
    await add('One');
    await add('Two');
    expect(await sharing.getSharedEntry('nope')).toBeNull();
    expect(await sharing.getSharedEntry({ $ne: null })).toBeNull();
  });

  it('keeps share data out of the export', async () => {
    await sharing.createShare(await add('Shared'));
    expect(JSON.stringify(await exportData())).not.toContain('tokenHash');
  });
});

describe('looking at a Drive file', () => {
  const reply = (status, body = '') => async () => new Response(body, { status });

  it('reads the type of a public file', async () => {
    const page = '<meta property="og:title" content="C0072.MP4">';
    expect(await inspectDriveFile(ID, reply(200, page))).toEqual({ access: 'public', type: 'video' });
  });

  it('reports a private file, and admits when it cannot tell', async () => {
    expect(await inspectDriveFile(ID, reply(302))).toEqual({ access: 'restricted', type: null });
    const broken = async () => {
      throw new Error('offline');
    };
    expect(await inspectDriveFile(ID, broken)).toEqual({ access: 'unknown', type: null });
  });
});
