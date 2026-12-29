'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navigation.module.css';

const HOME = { href: '/', label: 'Home' };
const JOURNAL = { href: '/journal', label: 'Journal' };
const GOALS = { href: '/goals/2027', label: '2027 Goals' };

const DESKTOP = [
  HOME,
  JOURNAL,
  GOALS,
  { href: '/collections', label: 'Collections' },
  { href: '/memories', label: 'Memories' },
  { href: '/settings', label: 'Settings' },
];

const MOBILE = [
  HOME,
  JOURNAL,
  { href: '/journal/new', label: '+', name: 'New entry' },
  { ...GOALS, label: 'Goals' },
  { href: '/more', label: 'More' },
];

function NavList({ items, className, pathname }) {
  // The longest matching link is the current one, so /journal/new does not
  // also highlight /journal.
  const current = items
    .filter(({ href }) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0];

  return (
    <nav className={className} aria-label="Main">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-label={item.name}
          aria-current={item === current ? 'page' : undefined}
          className={styles.link}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export default function Navigation() {
  const pathname = usePathname();

  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          GlooGoals
        </Link>
        <NavList items={DESKTOP} className={styles.desktop} pathname={pathname} />
      </header>
      <NavList items={MOBILE} className={styles.mobile} pathname={pathname} />
    </>
  );
}
