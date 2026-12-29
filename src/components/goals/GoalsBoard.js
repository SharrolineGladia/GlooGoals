'use client';

import { useState } from 'react';
import Menu from '@/components/ui/Menu';
import GoalItem from './GoalItem';
import {
  DeleteCategoryDialog,
  DeleteGoalDialog,
  GoalDialog,
  NewCategoryDialog,
  RenameCategoryDialog,
} from './GoalDialogs';
import { useSave } from '@/components/ui/useSave';
import styles from './Goals.module.css';

/** The ids in a new order, with the item at `index` moved one step. */
function swapped(items, index, step) {
  const ids = items.map((item) => item.id);
  [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
  return ids;
}

export default function GoalsBoard({ year, categories, progress }) {
  const [dialog, setDialog] = useState(null);
  const { save, busy, error } = useSave();
  const close = () => setDialog(null);

  const moveCategory = (index, step) =>
    save('PUT', '/api/goal-categories/order', { year, ids: swapped(categories, index, step) });
  const moveGoal = (category, index, step) =>
    save('PUT', '/api/goals/order', { categoryId: category.id, ids: swapped(category.goals, index, step) });

  return (
    <div className={styles.page}>
      <h1>My Goals for {year}</h1>

      {progress.total > 0 && (
        <section className={styles.summary} aria-label="Progress">
          <p>
            <strong>{progress.completed}</strong> of {progress.total} completed · {progress.inProgress} in progress
          </p>
          <progress className={styles.bar} value={progress.completed} max={progress.total}>
            {progress.percent}%
          </progress>
          <span>{progress.percent}%</span>
        </section>
      )}

      {error && <p role="alert" className="error">{error}</p>}

      {categories.length === 0 && (
        <div className={styles.empty}>
          <p>A fresh page. What would you like {year} to hold?</p>
          <button
            type="button"
            className="button primary"
            disabled={busy}
            onClick={() => save('POST', '/api/goal-categories', { year, starter: true })}
          >
            Start with suggested categories
          </button>
        </div>
      )}

      {categories.map((category, index) => (
        <section key={category.id} className={styles.section}>
          <header className={styles.heading}>
            <h2>{category.name}</h2>
            {category.goals.length > 0 && (
              <span className={styles.count}>
                {category.progress.completed}/{category.progress.total}
              </span>
            )}
            <Menu
              label={`Actions for ${category.name}`}
              items={[
                { label: 'Rename', onSelect: () => setDialog({ type: 'rename', category }) },
                { label: 'Move up', disabled: busy || index === 0, onSelect: () => moveCategory(index, -1) },
                {
                  label: 'Move down',
                  disabled: busy || index === categories.length - 1,
                  onSelect: () => moveCategory(index, 1),
                },
                { label: 'Delete', onSelect: () => setDialog({ type: 'deleteCategory', category }) },
              ]}
            />
          </header>

          <ul className={styles.list}>
            {category.goals.map((goal, i) => (
              <GoalItem
                key={goal.id}
                goal={goal}
                busy={busy}
                onStatus={(status) => save('PATCH', `/api/goals/${goal.id}`, { status })}
                actions={[
                  { label: 'Edit or move', onSelect: () => setDialog({ type: 'goal', goal }) },
                  { label: 'Move up', disabled: busy || i === 0, onSelect: () => moveGoal(category, i, -1) },
                  {
                    label: 'Move down',
                    disabled: busy || i === category.goals.length - 1,
                    onSelect: () => moveGoal(category, i, 1),
                  },
                  { label: 'Delete', onSelect: () => setDialog({ type: 'deleteGoal', goal }) },
                ]}
              />
            ))}
          </ul>

          <button type="button" className={styles.add} onClick={() => setDialog({ type: 'goal', category })}>
            + Add a goal
          </button>
        </section>
      ))}

      <button type="button" className="button" onClick={() => setDialog({ type: 'newCategory' })}>
        + Add category
      </button>

      {dialog?.type === 'newCategory' && <NewCategoryDialog year={year} onClose={close} />}
      {dialog?.type === 'rename' && <RenameCategoryDialog category={dialog.category} onClose={close} />}
      {dialog?.type === 'deleteCategory' && (
        <DeleteCategoryDialog
          category={dialog.category}
          others={categories.filter((c) => c.id !== dialog.category.id)}
          onClose={close}
        />
      )}
      {dialog?.type === 'goal' && (
        <GoalDialog goal={dialog.goal} categoryId={dialog.category?.id} categories={categories} onClose={close} />
      )}
      {dialog?.type === 'deleteGoal' && <DeleteGoalDialog goal={dialog.goal} onClose={close} />}
    </div>
  );
}
