import { notFound } from 'next/navigation';
import GoalsBoard from '@/components/goals/GoalsBoard';
import { requireOwnerPage } from '@/server/auth';
import { getGoalsPage } from '@/server/services/goals';

function readYear(value) {
  const year = /^\d{4}$/.test(value) ? Number(value) : 0;
  if (year < 2000 || year > 2100) notFound();
  return year;
}

export async function generateMetadata({ params }) {
  return { title: `My Goals for ${readYear((await params).year)}` };
}

export default async function GoalsPage({ params }) {
  await requireOwnerPage();
  const year = readYear((await params).year);

  return <GoalsBoard year={year} {...await getGoalsPage(year)} />;
}
