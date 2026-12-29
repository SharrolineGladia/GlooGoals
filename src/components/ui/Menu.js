'use client';

import { useEffect, useRef } from 'react';
import styles from './Menu.module.css';

/** A "⋯" button with actions. items: [{ label, onSelect, disabled }] */
export default function Menu({ label, items }) {
  const ref = useRef(null);
  const close = () => ref.current?.removeAttribute('open');

  useEffect(() => {
    const outside = (event) => {
      if (!ref.current?.contains(event.target)) close();
    };
    const escape = (event) => event.key === 'Escape' && close();
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  return (
    <details ref={ref} className={styles.menu}>
      <summary aria-label={label}>⋯</summary>
      <div className={styles.list}>
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={item.disabled}
            onClick={() => {
              close();
              item.onSelect();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </details>
  );
}
