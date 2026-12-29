import Link from 'next/link';
import entryStyles from '@/components/entries/Entries.module.css';
import PhotoStrip from '@/components/home/PhotoStrip';
import { formatDay } from '@/lib/journal';
import { objectId } from '@/lib/schemas';
import { requireOwnerPage } from '@/server/auth';
import { listCategories } from '@/server/services/categories';
import { listMedia } from '@/server/services/media';

export const metadata = { title: 'Memories' };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default async function MemoriesPage({ searchParams }) {
  await requireOwnerPage();
  const params = await searchParams;
  const text = (name) => (typeof params[name] === 'string' ? params[name] : '');
  const filters = {
    categoryId: objectId.safeParse(text('category')).success ? text('category') : '',
    from: DATE.test(text('from')) ? text('from') : '',
    to: DATE.test(text('to')) ? text('to') : '',
  };
  const categories = await listCategories();
  const { items, total, page, pages } = await listMedia({ ...filters, page: Number.parseInt(text('page'), 10) || 1 });
  const filtered = Object.values(filters).some(Boolean);
  const months = Map.groupBy(items, (item) => formatDay(item.date, { day: undefined }));
  const href = (to) => {
    const query = { category: filters.categoryId, from: filters.from, to: filters.to, page: to };
    return `/memories?${new URLSearchParams(Object.entries(query).filter(([, value]) => value))}`;
  };

  return (
    <>
      <h1>Memories</h1>

      {(total > 0 || filtered) && (
        <form className={entryStyles.filters} action="/memories" key={JSON.stringify(filters)}>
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
            From
            <input type="date" name="from" defaultValue={filters.from} />
          </label>
          <label className="field">
            To
            <input type="date" name="to" defaultValue={filters.to} />
          </label>
          <div className={entryStyles.filterActions}>
            <button type="submit" className="button">
              Find
            </button>
            {filtered && <Link href="/memories">Clear</Link>}
          </div>
        </form>
      )}

      {items.length === 0 && (
        <p className={entryStyles.empty}>
          {filtered ? 'Nothing matches those filters.' : 'Photos and videos from your entries will gather here.'}
        </p>
      )}

      {[...months].map(([month, group]) => (
        <section key={month}>
          <h2 className={entryStyles.month}>{month}</h2>
          <PhotoStrip items={group} />
        </section>
      ))}

      {pages > 1 && (
        <nav className={entryStyles.pager} aria-label="Pages">
          <span>{page > 1 && <Link href={href(page - 1)}>← Newer</Link>}</span>
          <span>
            Page {page} of {pages}
          </span>
          <span>{page < pages && <Link href={href(page + 1)}>Older →</Link>}</span>
        </nav>
      )}
    </>
  );
}
