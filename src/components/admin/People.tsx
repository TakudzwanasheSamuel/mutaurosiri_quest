"use client";

import { useCallback, useEffect, useState } from 'react';
import type { Profile, Role } from '@/lib/admin/types';
import type { AdminProps } from './Shell';
import { friendly } from './friendly';
import a from './admin.module.css';

const ROLES: [Role, string][] = [
  ['pending', 'No access'],
  ['reviewer', 'Reviewer'],
  ['admin', 'Admin'],
];

export function People({ repo, me }: Readonly<AdminProps>) {
  const [people, setPeople] = useState<Profile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => repo.people().then(setPeople).catch(e => setError(friendly(e))), [repo]);
  useEffect(() => {
    void load();
  }, [load]);

  const change = async (person: Profile, role: Role) => {
    try {
      await repo.setRole(person, role, me);
      await load();
    } catch (e) {
      setError(friendly(e));
    }
  };

  return (
    <section className={a.stack}>
      <h1>People</h1>
      <p className={a.muted}>
        Ask each person to sign in at this page once. They appear here, and you choose what they can do. Reviewers write and approve sayings. Admins also manage people and what can be
        played.
      </p>
      {error && (
        <p className={a.error} role="alert">
          {error}
        </p>
      )}
      <ul className={a.people}>
        {people.map(p => (
          <li key={p.uid}>
            <span>
              <strong>{p.name}</strong>
              <small>{p.email}</small>
            </span>
            {p.uid === me.uid ? (
              <span>You, {p.role}</span>
            ) : (
              <select aria-label={`Access for ${p.name}`} value={p.role} onChange={e => change(p, e.target.value as Role)}>
                {ROLES.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
