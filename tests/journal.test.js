import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { parseTags, PAGE_SIZE } from '@/lib/journal';
import { newEntry } from '@/lib/schemas';
import * as categories from '@/server/services/categories';
import * as entries from '@/server/services/entries';

let mongo;
let byName;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('journal');
});

beforeEach(async () => {
  await categories.listCategories(); // connects
  for (const collection of Object.values(mongoose.connection.collections)) await collection.deleteMany({});
  byName = Object.fromEntries((await categories.listCategories()).map((c) => [c.name, c.id]));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

const add = async (title, extra = {}) =>
  (await entries.createEntry({ title, date: '2027-01-15', categoryId: byName['Daily Life'], ...extra })).id;
const found = async (filters) => (await entries.listEntries(filters)).entries.map((e) => e.title);

describe('categories', () => {
  it('start with eight, with Other last', async () => {
    const list = await categories.listCategories();
    expect(list).toHaveLength(8);
    expect(list.at(-1)).toMatchObject({ name: 'Other', isFallback: true });
  });

  it('protect Other and refuse duplicate names', async () => {
    await expect(categories.deleteCategory(byName.Other)).rejects.toMatchObject({ status: 400 });
    await expect(categories.renameCategory(byName.Other, 'Misc')).rejects.toMatchObject({ status: 400 });
    await expect(categories.createCategory({ name: 'travel' })).rejects.toMatchObject({ status: 409 });
  });

  it('move entries to Other when deleted', async () => {
    const id = await add('Trip', { categoryId: byName.Travel });
    await categories.deleteCategory(byName.Travel);
    expect(await entries.getEntry(id)).toMatchObject({ category: 'Other' });
  });
});

describe('entries', () => {
  it('can be created, edited and deleted', async () => {
    const id = await add('First', { content: 'hello', tags: ['a'], links: [{ label: '', url: 'https://x.test' }] });
    await entries.updateEntry(id, { title: 'Changed', tags: [] });
    expect(await entries.getEntry(id)).toMatchObject({ title: 'Changed', content: 'hello', tags: [] });
    await entries.deleteEntry(id);
    expect(await entries.getEntry(id)).toBeNull();
    await expect(entries.deleteEntry(id)).rejects.toMatchObject({ status: 404 });
  });

  it('are listed newest date first', async () => {
    await add('Old', { date: '2027-01-01' });
    await add('New', { date: '2027-03-01' });
    await add('Middle', { date: '2027-02-01' });
    expect(await found()).toEqual(['New', 'Middle', 'Old']);
  });

  it('search title and content, treating symbols as plain text', async () => {
    await add('Swimming lesson');
    await add('Other day', { content: 'I went SWIMMING (finally)' });
    await add('Reading');
    expect(await found({ q: 'swimming' })).toHaveLength(2);
    expect(await found({ q: '(finally)' })).toEqual(['Other day']);
    expect(await found({ q: '.*' })).toEqual([]);
  });

  it('combine category, tag and date filters', async () => {
    await add('Match', { categoryId: byName.Travel, tags: ['goa'], date: '2027-04-10' });
    await add('Wrong tag', { categoryId: byName.Travel, date: '2027-04-10' });
    await add('Too late', { categoryId: byName.Travel, tags: ['goa'], date: '2027-05-10' });
    await add('Wrong category', { tags: ['goa'], date: '2027-04-10' });
    expect(await found({ categoryId: byName.Travel, tag: 'GOA', from: '2027-04-01', to: '2027-04-30' })).toEqual([
      'Match',
    ]);
  });

  it('are split into pages', async () => {
    for (let i = 0; i < PAGE_SIZE + 3; i++) await add(`Entry ${i}`);
    const second = await entries.listEntries({ page: 2 });
    expect(second).toMatchObject({ total: PAGE_SIZE + 3, pages: 2, page: 2 });
    expect(second.entries).toHaveLength(3);
    expect((await entries.listEntries({ page: 99 })).page).toBe(2);
  });
});

describe('entry input checks', () => {
  const base = { title: 'x', date: '2027-01-01', categoryId: 'a'.repeat(24) };

  it('rejects unsafe links and bad dates', () => {
    const link = (url) => newEntry.safeParse({ ...base, links: [{ label: '', url }] }).success;
    expect(link('https://example.com')).toBe(true);
    expect(link('javascript:alert(1)')).toBe(false);
    expect(link('data:text/html,x')).toBe(false);
    expect(newEntry.safeParse({ ...base, date: '2027-13-01' }).success).toBe(false);
    expect(newEntry.safeParse({ ...base, kind: 'book' }).success).toBe(false);
  });

  it('tidies tags', () => {
    expect(parseTags(' #Swim,  morning ,swim,, ')).toEqual(['swim', 'morning']);
  });
});
