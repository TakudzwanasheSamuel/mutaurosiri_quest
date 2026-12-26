"use client";

import { useEffect, useState } from 'react';
import type { AdminRepo, HistoryItem } from '@/lib/admin/types';
import { friendly, when } from './friendly';
import a from './admin.module.css';

export function Activity({ repo }: Readonly<{ repo: AdminRepo }>) {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    repo.history().then(setItems).catch(e => setError(friendly(e)));
  }, [repo]);
  return (
    <section className={a.stack}>
      <h1>Activity</h1>
      <p className={a.muted}>The last 100 changes, newest first.</p>
      {error && <p className={a.error}>{error}</p>}
      {items?.length === 0 && <p>Nothing has happened yet.</p>}
      <ul className={a.log}>
        {items?.map(h => (
          <li key={h.id}>
            {h.summary}
            <small>
              {h.byName}, {when(h.at)}
            </small>
          </li>
        ))}
      </ul>
    </section>
  );
}
