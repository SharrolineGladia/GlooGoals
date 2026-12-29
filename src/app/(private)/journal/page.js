import Link from 'next/link';
import EntryCard from '@/components/entries/EntryCard';
import styles from '@/components/entries/Entries.module.css';
import { formatDay } from '@/lib/journal';
import { objectId } from '@/lib/schemas';
import { requireOwnerPage } from '@/server/auth';
import { listCategories } from '@/server/services/categories';
import { listEntries } from '@/server/services/entries';

export const metadata = { title: 'Journal' };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Takes only well-formed values from the address bar. */
function readFilters(params) {
  const text = (name) => (typeof params[name] === 'string' ? params[name].trim().slice(0, 100) : '');
  return {
    q: text('q'),
    categoryId: objectId.safeParse(text('category')).success ? text('category') : '',
    tag: text('tag').toLowerCase(),
    from: DATE.test(text('from')) ? text('from') : '',
    to: DATE.test(text('to')) ? text('to') : '',
    page: Number.parseInt(text('page'), 10) || 1,
  };
}

function pageHref(filters, page) {
  const { categoryId, ...rest } = filters;
  const query = Object.entries({ ...rest, category: categoryId, page }).filter(([, value]) => value);
  return `/journal?${new URLSearchParams(query)}`;
}

export default async function JournalPage({ searchParams }) {
  await requireOwnerPage();
  const filters = readFilters(await searchParams);
  const categories = await listCategories();
  const { entries, total, page, pages } = await listEntries(filters);
  const filtered = Boolean(filters.q || filters.categoryId || filters.tag || filters.from || filters.to);

  const months = Map.groupBy(entries, (entry) => formatDay(entry.date, { day: undefined }));

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <h1>Journal</h1>
        <Link href="/journal/new" className={`button primary ${styles.write}`}>
          Write an entry
        </Link>
      </div>

      {(total > 0 || filtered) && (
        // keyed so that "Clear" also empties the boxes
        <form className={styles.filters} action="/journal" key={JSON.stringify(filters)}>
          <label className="field">
            Search
            <input type="search" name="q" defaultValue={filters.q} />
          </label>
          <label className="field">
            Category
            <select name="category" defaultValue={filters.categoryId}>
              <option value="">All</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Tag
            <input name="tag" defaultValue={filters.tag} />
          </label>
          <label className="field">
            From
            <input type="date" name="from" defaultValue={filters.from} />
          </label>
          <label className="field">
            To
            <input type="date" name="to" defaultValue={filters.to} />
          </label>
          <div className={styles.filterActions}>
            <button type="submit" className="button">
              Find
            </button>
            {filtered && <Link href="/journal">Clear</Link>}
          </div>
        </form>
      )}

      {entries.length === 0 && (
        <p className={styles.empty}>
          {filtered ? 'Nothing matches those filters.' : 'Your journal is waiting for its first memory.'}
        </p>
      )}

      {[...months].map(([month, items]) => (
        <section key={month}>
          <h2 className={styles.month}>{month}</h2>
          <ul className={styles.list}>
            {items.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </ul>
        </section>
      ))}

      {pages > 1 && (
        <nav className={styles.pager} aria-label="Pages">
          <span>{page > 1 && <Link href={pageHref(filters, page - 1)}>← Newer</Link>}</span>
          <span>
            Page {page} of {pages}
          </span>
          <span>{page < pages && <Link href={pageHref(filters, page + 1)}>Older →</Link>}</span>
        </nav>
      )}
    </div>
  );
}
