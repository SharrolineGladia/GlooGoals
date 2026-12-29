export const STATUSES = [
  { value: 'not_started', label: 'Not started' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

export const STARTER_CATEGORIES = [
  'Health & Fitness',
  'Learning & Knowledge',
  'Career & Finance',
  'Creativity & Hobbies',
];

export const LIMITS = { name: 80, title: 160, text: 4000 };

export function progressOf(goals) {
  const total = goals.length;
  const completed = goals.filter((goal) => goal.status === 'completed').length;
  const inProgress = goals.filter((goal) => goal.status === 'in_progress').length;
  return { total, completed, inProgress, percent: total ? Math.round((completed / total) * 100) : 0 };
}
