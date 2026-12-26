"use client";

import { useState } from 'react';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { DRAFT_LABEL, Row, RowState, STATE_LABEL } from '@/lib/admin/rows';
import { FIELD_LABEL, GENRES, problems } from '@/lib/content';
import { firstHalf } from '@/lib/performance';
import type { AdminProps } from './Shell';
import { friendly } from './friendly';
import a from './admin.module.css';

export const GENRE_NAME: Record<MutaurosiriCategory, string> = { proverbs: 'Tsumo', metaphors: 'Madimikira', ideophones: 'Nyaudzosingwi' };

interface Props extends AdminProps {
  rows: Row[];
  /** Only what is waiting for approval. */
  queue?: boolean;
  showUnchecked?: boolean;
  onOpen: (id: string) => void;
  onChanged: () => Promise<void>;
}

export function SayingsList({ repo, me, rows, queue, showUnchecked, onOpen, onChanged }: Readonly<Props>) {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<'all' | MutaurosiriCategory>('all');
  const [state, setState] = useState<'all' | RowState>('all');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const needle = query.trim().toLowerCase();
  const shown = rows.filter(
    r =>
      (genre === 'all' || r.shown.genre === genre) &&
      (state === 'all' || r.state === state) &&
      (!needle || [r.shown.prompt, r.shown.answer, r.shown.english, r.shown.explanation].join(' ').toLowerCase().includes(needle)),
  );
  const count = (s: RowState) => rows.filter(r => r.state === s).length;
  const untouched = rows.filter(r => r.state === 'unchecked' && !r.draft && r.live && !problems(r.live).length);

  const run = async (work: () => Promise<void>, done: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await work();
      setMessage(done);
      await onChanged();
    } catch (e) {
      setMessage(friendly(e));
    } finally {
      setBusy(false);
    }
  };

  const sendAll = () =>
    run(async () => {
      for (const r of untouched) await repo.saveDraft(r.id, { kind: 'edit', content: r.live! }, true, me);
    }, 'Sent. Someone else can now approve each one.');

  return (
    <section className={a.stack}>
      <div className={a.head}>
        <h1>{queue ? 'Waiting for approval' : 'Sayings'}</h1>
        {!queue && (
          <button type="button" className={a.btn} onClick={() => onOpen('new')}>
            Add a saying
          </button>
        )}
      </div>

      {queue ? (
        <p className={a.muted}>Every change needs a second person. You cannot approve your own.</p>
      ) : (
        <>
          <p>
            {count('approved')} approved, {count('unchecked')} not checked yet, {count('removed')} removed.
          </p>
          {me.role === 'admin' && (
            <div className={a.box}>
              <label className={a.check}>
                <input
                  type="checkbox"
                  checked={!!showUnchecked}
                  disabled={busy}
                  onChange={e => run(() => repo.setShowUnchecked(e.target.checked, me), 'Saved. Players see this within a minute or two.')}
                />
                <span>
                  <strong>Play sayings nobody has checked yet.</strong> They are marked “still being checked” in the game. Turn this off once enough are approved.
                </span>
              </label>
              {untouched.length > 0 && (
                <button type="button" className={a.ghost} disabled={busy} onClick={sendAll}>
                  Send all {untouched.length} unchecked sayings for approval as they are
                </button>
              )}
            </div>
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}

      {!queue && (
        <div className={a.filters}>
          <label className={a.field}>
            <span>Search</span>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} />
          </label>
          <label className={a.field}>
            <span>{FIELD_LABEL.genre}</span>
            <select value={genre} onChange={e => setGenre(e.target.value as typeof genre)}>
              <option value="all">All</option>
              {GENRES.map(g => (
                <option key={g} value={g}>
                  {GENRE_NAME[g]}
                </option>
              ))}
            </select>
          </label>
          <label className={a.field}>
            <span>Status</span>
            <select value={state} onChange={e => setState(e.target.value as typeof state)}>
              <option value="all">All</option>
              {(Object.keys(STATE_LABEL) as RowState[]).map(s => (
                <option key={s} value={s}>
                  {STATE_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {shown.length === 0 ? (
        <p className={a.muted}>{queue ? 'Nothing is waiting.' : 'No sayings match.'}</p>
      ) : (
        <ul className={a.list}>
          {shown.map(r => (
            <li key={r.id} data-genre={r.shown.genre}>
              <button type="button" onClick={() => onOpen(r.id)}>
                {r.shown.image ? <img src={r.shown.image} alt="" width={80} height={60} /> : <span className={a.noPicture} />}
                <span className={a.what}>
                  <strong lang="sn">{firstHalf(r.shown.prompt) || 'Untitled'}</strong>
                  <span>{r.shown.answer}</span>
                </span>
                <span className={a.badges}>
                  <span data-state={r.state}>{STATE_LABEL[r.state]}</span>
                  {r.draft && (
                    <span data-state={r.draft.status}>
                      {r.draft.kind === 'remove' ? 'Removal: ' : ''}
                      {DRAFT_LABEL[r.draft.status]}, {r.draft.by === me.uid ? 'you' : r.draft.byName}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
