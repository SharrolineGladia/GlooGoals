import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { goalChanges, newCategory, newGoal } from '@/lib/schemas';
import Goal from '@/server/models/Goal';
import * as goals from '@/server/services/goals';

let mongo;

beforeAll(async () => {
  // a replica set, because deleting a category uses a transaction
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.MONGODB_URI = mongo.getUri('goals');
});

beforeEach(async () => {
  await goals.getGoalsPage(2027); // connects
  for (const collection of Object.values(mongoose.connection.collections)) await collection.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

const category = async (name, year = 2027) => (await goals.createCategory({ year, name })).id;
const goal = async (categoryId, title, extra) => (await goals.createGoal({ categoryId, title, ...extra })).id;
const page = () => goals.getGoalsPage(2027);
const titles = async () => (await page()).categories.map((c) => [c.name, c.goals.map((g) => g.title)]);

describe('categories', () => {
  it('are unique per year, ignoring capitals', async () => {
    const id = await category('Health');
    await category('Money');
    await expect(category('health')).rejects.toMatchObject({ status: 409 });
    await expect(goals.renameCategory(id, 'MONEY')).rejects.toMatchObject({ status: 409 });
    await expect(category('Health', 2028)).resolves.toBeTruthy();
  });

  it('can be renamed and reordered', async () => {
    const a = await category('A');
    const b = await category('B');
    await goals.renameCategory(a, 'Apples');
    await goals.reorderCategories({ year: 2027, ids: [b, a] });
    expect((await page()).categories.map((c) => c.name)).toEqual(['B', 'Apples']);
  });

  it('refuse an incomplete or repeated order', async () => {
    const a = await category('A');
    await category('B');
    await expect(goals.reorderCategories({ year: 2027, ids: [a] })).rejects.toMatchObject({ status: 409 });
    await expect(goals.reorderCategories({ year: 2027, ids: [a, a] })).rejects.toMatchObject({ status: 409 });
  });

  it('adds starter categories only to an empty year', async () => {
    await goals.addStarterCategories(2027);
    await goals.addStarterCategories(2027);
    expect((await page()).categories).toHaveLength(4);
  });
});

describe('deleting a category', () => {
  it('will not drop goals without being told to', async () => {
    const a = await category('A');
    await goal(a, 'Swim');
    await expect(goals.deleteCategory(a)).rejects.toMatchObject({ status: 409 });
    expect(await titles()).toEqual([['A', ['Swim']]]);
  });

  it('moves goals to the end of another category', async () => {
    const a = await category('A');
    const b = await category('B');
    await goal(a, 'Swim');
    await goal(a, 'Run');
    await goal(b, 'Read');
    await goals.deleteCategory(a, { moveTo: b });
    expect(await titles()).toEqual([['B', ['Read', 'Swim', 'Run']]]);
  });

  it('deletes goals when asked', async () => {
    const a = await category('A');
    await goal(a, 'Swim');
    await goals.deleteCategory(a, { deleteGoals: true });
    expect(await Goal.countDocuments()).toBe(0);
  });

  it('refuses to move goals into another year, and changes nothing', async () => {
    const a = await category('A');
    const next = await category('Next', 2028);
    await goal(a, 'Swim');
    await expect(goals.deleteCategory(a, { moveTo: next })).rejects.toMatchObject({ status: 400 });
    expect(await titles()).toEqual([['A', ['Swim']]]);
  });
});

describe('goals', () => {
  it('track status and progress', async () => {
    const a = await category('A');
    const one = await goal(a, 'One');
    const two = await goal(a, 'Two');
    await goal(a, 'Three');
    await goals.updateGoal(one, { status: 'completed' });
    await goals.updateGoal(two, { status: 'in_progress' });
    expect((await page()).progress).toEqual({ total: 3, completed: 1, inProgress: 1, percent: 33 });
    expect((await Goal.findById(one)).completedAt).toBeInstanceOf(Date);
    await goals.updateGoal(one, { status: 'not_started' });
    expect((await Goal.findById(one)).completedAt).toBeNull();
  });

  it('can be edited, moved, reordered and deleted', async () => {
    const a = await category('A');
    const b = await category('B');
    const one = await goal(a, 'One');
    const two = await goal(a, 'Two');
    await goals.reorderGoals({ categoryId: a, ids: [two, one] });
    expect(await titles()).toEqual([['A', ['Two', 'One']], ['B', []]]);
    await goals.updateGoal(two, { categoryId: b, title: 'Deux', notes: 'n', targetDate: '2027-06-01' });
    expect((await page()).categories[1].goals[0]).toMatchObject({ title: 'Deux', notes: 'n', targetDate: '2027-06-01' });
    await goals.deleteGoal(one);
    expect(await titles()).toEqual([['A', []], ['B', ['Deux']]]);
  });

  it('cannot move to another year', async () => {
    const a = await category('A');
    const next = await category('Next', 2028);
    const one = await goal(a, 'One');
    await expect(goals.updateGoal(one, { categoryId: next })).rejects.toMatchObject({ status: 400 });
  });
});

describe('input checks', () => {
  const categoryId = 'a'.repeat(24);

  it('rejects blank titles, bad dates and unknown fields', () => {
    expect(newGoal.safeParse({ categoryId, title: '   ' }).success).toBe(false);
    expect(newGoal.safeParse({ categoryId, title: 'x', targetDate: '2027-02-30' }).success).toBe(false);
    expect(goalChanges.safeParse({ year: 1999 }).success).toBe(false);
    expect(goalChanges.safeParse({ status: 'done' }).success).toBe(false);
    expect(newCategory.safeParse({ year: 2027, name: { $ne: null } }).success).toBe(false);
  });

  it('accepts a normal goal with an empty date', () => {
    expect(newGoal.safeParse({ categoryId, title: ' Swim ', targetDate: '' }).data.title).toBe('Swim');
  });
});
