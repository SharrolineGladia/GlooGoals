'use client';

import { LIMITS, STATUSES } from '@/lib/goals';
import FormDialog from '@/components/ui/FormDialog';

function CategoryName({ value }) {
  return (
    <label className="field">
      Name
      <input name="name" defaultValue={value} maxLength={LIMITS.name} required autoFocus />
    </label>
  );
}

function CategoryOptions({ categories }) {
  return categories.map((category) => (
    <option key={category.id} value={category.id}>
      {category.name}
    </option>
  ));
}

export function NewCategoryDialog({ year, onClose }) {
  return (
    <FormDialog
      title="New category"
      submitLabel="Add category"
      onClose={onClose}
      toRequest={({ name }) => ['POST', '/api/goal-categories', { year, name }]}
    >
      <CategoryName />
    </FormDialog>
  );
}

export function RenameCategoryDialog({ category, onClose }) {
  return (
    <FormDialog
      title="Rename category"
      submitLabel="Save"
      onClose={onClose}
      toRequest={({ name }) => ['PATCH', `/api/goal-categories/${category.id}`, { name }]}
    >
      <CategoryName value={category.name} />
    </FormDialog>
  );
}

export function DeleteCategoryDialog({ category, others, onClose }) {
  const count = category.goals.length;

  return (
    <FormDialog
      title={`Delete “${category.name}”?`}
      submitLabel="Delete"
      onClose={onClose}
      toRequest={({ moveTo }) => [
        'DELETE',
        `/api/goal-categories/${category.id}`,
        moveTo ? { moveTo } : { deleteGoals: true },
      ]}
    >
      {count === 0 && <p>This category has no goals.</p>}
      {count > 0 && (
        <label className="field">
          What should happen to its {count === 1 ? 'goal' : `${count} goals`}?
          <select name="moveTo" defaultValue={others[0]?.id ?? ''}>
            <CategoryOptions categories={others.map((c) => ({ ...c, name: `Move to ${c.name}` }))} />
            <option value="">Delete permanently</option>
          </select>
        </label>
      )}
    </FormDialog>
  );
}

/** Adds a goal when `goal` is missing, otherwise edits it. */
export function GoalDialog({ goal, categoryId, categories, onClose }) {
  return (
    <FormDialog
      title={goal ? 'Edit goal' : 'New goal'}
      submitLabel={goal ? 'Save' : 'Add goal'}
      onClose={onClose}
      toRequest={(values) => (goal ? ['PATCH', `/api/goals/${goal.id}`, values] : ['POST', '/api/goals', values])}
    >
      <label className="field">
        Goal
        <input name="title" defaultValue={goal?.title} maxLength={LIMITS.title} required autoFocus />
      </label>
      <label className="field">
        Category
        <select name="categoryId" defaultValue={goal?.categoryId ?? categoryId}>
          <CategoryOptions categories={categories} />
        </select>
      </label>
      <label className="field">
        Status
        <select name="status" defaultValue={goal?.status ?? 'not_started'}>
          {STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Target date (optional)
        <input type="date" name="targetDate" defaultValue={goal?.targetDate} />
      </label>
      <label className="field">
        Description (optional)
        <textarea name="description" rows={2} defaultValue={goal?.description} maxLength={LIMITS.text} />
      </label>
      <label className="field">
        Notes (optional)
        <textarea name="notes" rows={3} defaultValue={goal?.notes} maxLength={LIMITS.text} />
      </label>
    </FormDialog>
  );
}

export function DeleteGoalDialog({ goal, onClose }) {
  return (
    <FormDialog
      title="Delete goal?"
      submitLabel="Delete"
      onClose={onClose}
      toRequest={() => ['DELETE', `/api/goals/${goal.id}`]}
    >
      <p>“{goal.title}” and its notes will be removed permanently.</p>
    </FormDialog>
  );
}
