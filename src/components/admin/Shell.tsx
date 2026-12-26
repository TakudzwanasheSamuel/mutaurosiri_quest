"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Row, buildRows } from '@/lib/admin/rows';
import type { AdminRepo, Profile, Snapshot } from '@/lib/admin/types';
import { Activity } from './Activity';
import { Editor } from './Editor';
import { People } from './People';
import { ReviewSheet } from './ReviewSheet';
import { SayingsList } from './SayingsList';
import { friendly } from './friendly';
import a from './admin.module.css';

type Tab = 'sayings' | 'approve' | 'sheet' | 'activity' | 'people';

export interface AdminProps {
  repo: AdminRepo;
  me: Profile;
}

export function Shell({ repo, me }: Readonly<AdminProps>) {
  const [tab, setTab] = useState<Tab>('sayings');
  /** The saying being edited, or "new". */
  const [open, setOpen] = useState<string | null>(null);
  const [data, setData] = useState<Snapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await repo.load());
      setError(null);
    } catch (e) {
      setError(friendly(e));
    }
  }, [repo]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab, open]);

  const rows = useMemo<Row[]>(() => (data ? buildRows(data) : []), [data]);
  const waiting = rows.filter(r => r.draft?.status === 'submitted');
  const forMe = waiting.filter(r => r.draft!.by !== me.uid).length;

  const tabs: [Tab, string][] = [
    ['sayings', 'Sayings'],
    ['approve', forMe ? `To approve (${forMe})` : 'To approve'],
    ['sheet', 'Review sheet'],
    ['activity', 'Activity'],
  ];
  if (me.role === 'admin') tabs.push(['people', 'People']);

  const close = () => {
    setOpen(null);
    void reload();
  };

  return (
    <div className={a.app}>
      <header className={a.header}>
        <div className={a.brand}>
          <img src="/brand/emblem.webp" alt="" width={44} height={44} />
          <p>
            <strong>Mutaurosiri Quest</strong>
            <span>
              {me.name}, {me.role}
            </span>
          </p>
          <button type="button" className={a.link} onClick={() => repo.signOut()}>
            Sign out
          </button>
        </div>
        <nav className={a.tabs} aria-label="Sections">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => {
                setTab(id);
                setOpen(null);
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className={a.main}>
        {error && (
          <p className={a.error} role="alert">
            {error}{' '}
            <button type="button" className={a.link} onClick={reload}>
              Try again
            </button>
          </p>
        )}
        {!data && !error && <p>Loading…</p>}
        {data && open && <Editor key={open} repo={repo} me={me} row={rows.find(r => r.id === open) ?? null} onClose={close} />}
        {data && !open && tab === 'sayings' && <SayingsList repo={repo} me={me} rows={rows} showUnchecked={data.published.showUnchecked} onOpen={setOpen} onChanged={reload} />}
        {data && !open && tab === 'approve' && <SayingsList repo={repo} me={me} rows={waiting} queue onOpen={setOpen} onChanged={reload} />}
        {data && !open && tab === 'sheet' && <ReviewSheet rows={rows} />}
        {!open && tab === 'activity' && <Activity repo={repo} />}
        {!open && tab === 'people' && me.role === 'admin' && <People repo={repo} me={me} />}
      </main>
    </div>
  );
}
