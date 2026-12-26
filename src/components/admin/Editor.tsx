"use client";

import { useEffect, useState } from 'react';
import { MeetCard } from '@/components/play/MeetCard';
import { BUILT_IN, DRAFT_LABEL, Row, STATE_LABEL, blankSaying } from '@/lib/admin/rows';
import { preparePicture } from '@/lib/admin/picture';
import type { HistoryItem, Note } from '@/lib/admin/types';
import { FIELD_LABEL, GENRES, Saying, changes, isImagePath, problems } from '@/lib/content';
import { firstHalf } from '@/lib/performance';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { GENRE_NAME } from './SayingsList';
import type { AdminProps } from './Shell';
import { friendly, when } from './friendly';
import a from './admin.module.css';

const PICTURES = [...new Set([...BUILT_IN.values()].map(s => s.image))];
const PLACEHOLDER: Partial<Record<keyof Saying, Record<MutaurosiriCategory, string>>> = {
  prompt: { proverbs: 'The first half, for example: Tsuro pfupi haitemi', metaphors: 'For example: Kudya danga', ideophones: 'For example: Ndo-o' },
  answer: { proverbs: 'The second half, for example: uswa urefu', metaphors: 'The real meaning, for example: to marry', ideophones: 'What it means, for example: darkness' },
};

interface Props extends AdminProps {
  /** Null for a new saying. */
  row: Row | null;
  onClose: () => void;
}

export function Editor({ repo, me, row, onClose }: Readonly<Props>) {
  const [id] = useState(() => row?.id ?? String(Date.now()));
  const [saying, setSaying] = useState<Saying>(() => row?.shown ?? blankSaying(Number(id)));
  const [accept, setAccept] = useState(() => (row?.shown.accept ?? []).join(', '));
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const draft = row?.draft ?? null;
  const mine = draft?.by === me.uid;
  const forMe = draft?.status === 'submitted' && !mine;
  const set = <K extends keyof Saying>(k: K, v: Saying[K]) => setSaying(s => ({ ...s, [k]: v }));

  const current: Saying = {
    ...saying,
    accept: accept
      .split(',')
      .map(x => x.trim())
      .filter(Boolean),
  };
  const missing = problems(current);

  const run = async (work: () => Promise<void>, stay = false) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      if (!stay) onClose();
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  };

  const save = (submit: boolean) => run(() => repo.saveDraft(id, { kind: 'edit', content: current }, submit, me));

  const upload = (file: File | undefined) => {
    if (file) void run(async () => set('image', await repo.addPicture(await preparePicture(file), me)), true);
  };

  const text = (k: 'prompt' | 'answer' | 'clue' | 'english' | 'explanation' | 'sources', long = false) => {
    const props = {
      value: saying[k],
      placeholder: PLACEHOLDER[k]?.[saying.genre],
      onChange: (e: { target: { value: string } }) => set(k, e.target.value),
      lang: k === 'prompt' ? 'sn' : undefined,
    };
    return (
      <label className={a.field}>
        <span>{FIELD_LABEL[k]}</span>
        {long ? <textarea rows={3} {...props} /> : <input {...props} />}
      </label>
    );
  };

  return (
    <section className={a.stack}>
      <div className={a.head}>
        <button type="button" className={a.link} onClick={onClose}>
          Back
        </button>
        {row && (
          <p className={a.badges}>
            <span data-state={row.state}>{STATE_LABEL[row.state]}</span>
            {draft && <span data-state={draft.status}>{DRAFT_LABEL[draft.status]}</span>}
          </p>
        )}
      </div>
      <h1 lang={row ? 'sn' : undefined}>{row ? firstHalf(row.shown.prompt) || 'Untitled' : 'New saying'}</h1>
      {row?.approved && (
        <p className={a.muted}>
          Written by {row.approved.byName}, approved by {row.approved.approvedByName} on {when(row.approved.approvedAt)}
        </p>
      )}

      {draft && (
        <div className={a.box}>
          <h2>{draft.kind === 'remove' ? 'Remove this saying' : row?.live ? 'What would change' : 'A new saying'}</h2>
          <p className={a.muted}>
            By {mine ? 'you' : draft.byName}, {when(draft.at)}
          </p>
          {draft.status === 'returned' && (
            <p className={a.error}>
              Sent back by {draft.returnedBy}: {draft.reason}
            </p>
          )}
          {draft.content && <Changes before={row!.live} after={draft.content} />}
          {draft.status === 'submitted' && mine && <p>Someone else needs to approve this.</p>}
          {forMe && (
            <>
              <div className={a.row}>
                <button type="button" className={a.btn} disabled={busy} onClick={() => run(() => repo.approve(draft, me))}>
                  {draft.kind === 'remove' ? 'Approve and remove' : 'Approve and publish'}
                </button>
              </div>
              <label className={a.field}>
                <span>Or say what needs fixing</span>
                <textarea rows={2} value={reason} maxLength={500} onChange={e => setReason(e.target.value)} />
              </label>
              <button type="button" className={a.ghost} disabled={busy || !reason.trim()} onClick={() => run(() => repo.returnDraft(draft, reason.trim(), me))}>
                Send back
              </button>
            </>
          )}
          {(mine || me.role === 'admin') && (
            <button type="button" className={a.link} disabled={busy} onClick={() => run(() => repo.discardDraft(draft, me))}>
              Discard this change
            </button>
          )}
        </div>
      )}
      {error && (
        <p className={a.error} role="alert">
          {error}
        </p>
      )}

      <div className={a.columns}>
        <div className={a.stack}>
          {forMe && <p className={a.muted}>If you edit it yourself, it becomes your change and someone else must approve it.</p>}
          <div className={a.two}>
            <label className={a.field}>
              <span>{FIELD_LABEL.genre}</span>
              <select value={saying.genre} onChange={e => set('genre', e.target.value as MutaurosiriCategory)}>
                {GENRES.map(g => (
                  <option key={g} value={g}>
                    {GENRE_NAME[g]}
                  </option>
                ))}
              </select>
            </label>
            <label className={a.field}>
              <span>{FIELD_LABEL.difficulty}</span>
              <select value={saying.difficulty} onChange={e => set('difficulty', Number(e.target.value))}>
                <option value={1}>1, easy</option>
                <option value={2}>2, medium</option>
                <option value={3}>3, hard</option>
              </select>
            </label>
          </div>
          {text('prompt')}
          {text('answer')}
          <label className={a.field}>
            <span>{FIELD_LABEL.accept}, separated by commas</span>
            <input value={accept} onChange={e => setAccept(e.target.value)} />
          </label>
          {text('english')}
          {text('explanation', true)}
          {text('clue')}
          <fieldset className={a.pictures}>
            <legend>{FIELD_LABEL.image}</legend>
            {(PICTURES.includes(saying.image) || !isImagePath(saying.image) ? PICTURES : [saying.image, ...PICTURES]).map(path => (
              <button key={path} type="button" aria-pressed={saying.image === path} aria-label={path.split('/').pop()} onClick={() => set('image', path)}>
                <img src={path} alt="" width={80} height={60} />
              </button>
            ))}
            <label className={a.upload}>
              Add a picture
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => upload(e.target.files?.[0])} />
            </label>
          </fieldset>
          {text('sources', true)}
          <p className={a.muted}>Where this comes from: a book, a dictionary, or the name of the person who confirmed it.</p>

          {missing.length > 0 && (
            <div className={a.box}>
              <h2>Before it can be sent</h2>
              <ul>
                {missing.map(m => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          <div className={a.row}>
            <button type="button" className={a.btn} disabled={busy || missing.length > 0} onClick={() => save(true)}>
              Send for approval
            </button>
            <button type="button" className={a.ghost} disabled={busy} onClick={() => save(false)}>
              Save as draft
            </button>
            {row?.live && !draft && (
              <button type="button" className={a.link} disabled={busy} onClick={() => run(() => repo.saveDraft(id, { kind: 'remove', content: null }, true, me))}>
                Ask to remove it
              </button>
            )}
          </div>
        </div>

        <aside className={a.stack}>
          <div className={a.preview} data-genre={saying.genre}>
            <h2>How players meet it</h2>
            <MeetCard key={saying.genre} genre={saying.genre} item={current} onNext={() => undefined} />
          </div>
          {row && <Discussion repo={repo} me={me} id={id} />}
        </aside>
      </div>
    </section>
  );
}

function Changes({ before, after }: Readonly<{ before: Saying | null; after: Saying }>) {
  const list = changes(before, after);
  if (!list.length) return <p>No wording changes. Approving confirms it is right as it stands.</p>;
  return (
    <dl className={a.changes}>
      {list.map(c => (
        <div key={c.field}>
          <dt>{c.field}</dt>
          {c.before && (
            <dd>
              <del>{c.before}</del>
            </dd>
          )}
          <dd>
            <ins>{c.after || 'Empty'}</ins>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Discussion({ repo, me, id }: Readonly<AdminProps & { id: string }>) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    repo.notes(id).then(setNotes).catch(e => setError(friendly(e)));
    repo.history(id).then(setHistory).catch(e => setError(friendly(e)));
  }, [repo, id]);

  const post = async () => {
    try {
      await repo.addNote(id, text, me);
      setText('');
      setNotes(await repo.notes(id));
    } catch (e) {
      setError(friendly(e));
    }
  };

  return (
    <div className={a.box}>
      <h2>Comments</h2>
      {error && <p className={a.error}>{error}</p>}
      <ul className={a.log}>
        {notes.map(n => (
          <li key={n.id}>
            {n.text}
            <small>
              {n.byName}, {when(n.at)}
            </small>
          </li>
        ))}
      </ul>
      <label className={a.field}>
        <span>Add a comment</span>
        <textarea rows={2} value={text} maxLength={2000} onChange={e => setText(e.target.value)} />
      </label>
      <button type="button" className={a.ghost} disabled={!text.trim()} onClick={post}>
        Post comment
      </button>
      {history.length > 0 && (
        <>
          <h2>History</h2>
          <ul className={a.log}>
            {history.map(h => (
              <li key={h.id}>
                {h.summary}
                <small>
                  {h.byName}, {when(h.at)}
                </small>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
