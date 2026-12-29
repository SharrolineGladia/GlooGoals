export const KINDS = ['general', 'book', 'learning', 'project', 'activity'];

export const DEFAULT_CATEGORIES = [
  { name: 'Daily Life', defaultKind: 'general' },
  { name: 'Experiences', defaultKind: 'activity' },
  { name: 'Learning', defaultKind: 'learning' },
  { name: 'Reading', defaultKind: 'book' },
  { name: 'Creative Projects', defaultKind: 'project' },
  { name: 'Travel', defaultKind: 'activity' },
  { name: 'Reflections', defaultKind: 'general' },
  { name: 'Other', defaultKind: 'general', isFallback: true },
];

export const ENTRY_LIMITS = { title: 200, content: 50_000, tag: 40, tags: 20, links: 10, label: 120, url: 2000 };

export const PAGE_SIZE = 20;

export const formatDay = (date, options = {}) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
    timeZone: 'UTC',
  });

/** "swim,  Morning ,swim" becomes ["swim", "morning"]. */
export function parseTags(value) {
  const tags = String(value)
    .split(',')
    .map((tag) => tag.trim().replace(/^#+/, '').toLowerCase())
    .filter(Boolean);
  return [...new Set(tags)];
}

export function isWebLink(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
