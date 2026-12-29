import { z } from 'zod';
import { parseDriveId } from './drive';
import { LIMITS, STATUSES } from './goals';
import { DETAIL_STATUSES, ENTRY_LIMITS, isWebLink, KINDS } from './journal';

const id = z.string().regex(/^[a-f0-9]{24}$/i, 'Unknown item.');
const year = z.number().int().min(2000).max(2100);
const name = z.string().trim().min(1, 'Give it a name.').max(LIMITS.name);
const text = z.string().trim().max(LIMITS.text);
const date = z.union([z.literal(''), z.iso.date('Choose a valid date.')]);

const goalFields = {
  title: z.string().trim().min(1, 'Give your goal a title.').max(LIMITS.title),
  description: text,
  notes: text,
  targetDate: date,
  status: z.enum(STATUSES.map((s) => s.value)),
  categoryId: id,
};

export const newCategory = z.union([
  z.strictObject({ year, starter: z.literal(true) }),
  z.strictObject({ year, name }),
]);
export const renameCategory = z.strictObject({ name });
export const removeCategory = z.strictObject({ moveTo: id.optional(), deleteGoals: z.boolean().optional() });
export const categoryOrder = z.strictObject({ year, ids: z.array(id).max(200) });

export const newGoal = z.strictObject(goalFields).partial().required({ title: true, categoryId: true });
export const goalChanges = z.strictObject(goalFields).partial();
export const goalOrder = z.strictObject({ categoryId: id, ids: z.array(id).max(500) });

export const profile = z.strictObject({
  displayName: z.string().trim().max(ENTRY_LIMITS.label),
  intro: z.string().trim().max(500),
});

export const objectId = id;

const link = z.strictObject({
  label: z.string().trim().max(ENTRY_LIMITS.label),
  url: z.string().trim().max(ENTRY_LIMITS.url).refine(isWebLink, 'Links must start with http:// or https://'),
});

/** A pasted Drive link, turned into the file's id. */
const driveId = z
  .string()
  .max(ENTRY_LIMITS.url)
  .transform((value, context) => {
    const parsed = parseDriveId(value);
    if (!parsed) context.addIssue({ code: 'custom', message: 'That is not a Google Drive file link.' });
    return parsed;
  });

export const driveLink = z.strictObject({ link: driveId });

const mediaItem = z
  .strictObject({
    link: driveId,
    type: z.enum(['image', 'video']),
    caption: z.string().trim().max(ENTRY_LIMITS.caption).default(''),
    role: z.enum(['attachment', 'cover']).default('attachment'),
  })
  .transform(({ link, ...item }) => ({ ...item, driveFileId: link }));

const optionalDate = z.union([z.literal(''), z.iso.date('Choose a valid date.')]);
const short = z.string().trim().max(ENTRY_LIMITS.label);

// Extra fields for books, learning, projects and activities.
const details = z
  .strictObject({
    author: short,
    startedOn: optionalDate,
    finishedOn: optionalDate,
    rating: z.number().int().min(0).max(5), // 0 means not rated
    status: z.enum(['', ...DETAIL_STATUSES.map((s) => s.value)]),
    progressNote: short,
    activityName: short,
  })
  .partial();

const entryFields = {
  details,
  media: z
    .array(mediaItem)
    .max(ENTRY_LIMITS.media, 'Use fewer photos and videos in one entry.')
    .refine((items) => items.filter((item) => item.role === 'cover').length <= 1, 'Choose only one cover.'),
  title: z.string().trim().min(1, 'Give your entry a title.').max(ENTRY_LIMITS.title),
  date: z.iso.date('Choose a valid date.'),
  categoryId: id,
  content: z.string().max(ENTRY_LIMITS.content, 'That entry is too long to save in one piece.'),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(ENTRY_LIMITS.tag, 'Keep each tag short.')).max(ENTRY_LIMITS.tags, 'Use fewer tags.'),
  links: z.array(link).max(ENTRY_LIMITS.links, 'Use fewer links.'),
};

export const newJournalCategory = z.strictObject({ name, defaultKind: z.enum(KINDS).default('general') });

export const newEntry = z.strictObject(entryFields).partial().required({ title: true, date: true, categoryId: true });
export const entryChanges = z.strictObject(entryFields).partial();
