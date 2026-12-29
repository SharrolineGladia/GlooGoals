'use client';

import { useState } from 'react';
import FormDialog from '@/components/ui/FormDialog';
import Menu from '@/components/ui/Menu';
import { LIMITS } from '@/lib/goals';
import styles from './Categories.module.css';

function NameField({ value }) {
  return (
    <label className="field">
      Name
      <input name="name" defaultValue={value} maxLength={LIMITS.name} required autoFocus />
    </label>
  );
}

export default function Categories({ categories }) {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const { type, category } = dialog ?? {};

  return (
    <section className={styles.section}>
      <h2>Journal categories</h2>
      <ul className={styles.list}>
        {categories.map((item) => (
          <li key={item.id}>
            <span>{item.name}</span>
            {!item.isFallback && (
              <Menu
                label={`Actions for ${item.name}`}
                items={[
                  { label: 'Rename', onSelect: () => setDialog({ type: 'rename', category: item }) },
                  { label: 'Delete', onSelect: () => setDialog({ type: 'delete', category: item }) },
                ]}
              />
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="button" onClick={() => setDialog({ type: 'new' })}>
        + Add category
      </button>

      {type === 'new' && (
        <FormDialog
          title="New category"
          submitLabel="Add category"
          onClose={close}
          toRequest={({ name }) => ['POST', '/api/categories', { name }]}
        >
          <NameField />
        </FormDialog>
      )}
      {type === 'rename' && (
        <FormDialog
          title="Rename category"
          submitLabel="Save"
          onClose={close}
          toRequest={({ name }) => ['PATCH', `/api/categories/${category.id}`, { name }]}
        >
          <NameField value={category.name} />
        </FormDialog>
      )}
      {type === 'delete' && (
        <FormDialog
          title={`Delete “${category.name}”?`}
          submitLabel="Delete"
          onClose={close}
          toRequest={() => ['DELETE', `/api/categories/${category.id}`]}
        >
          <p>Its entries are kept and move to “Other”.</p>
        </FormDialog>
      )}
    </section>
  );
}
