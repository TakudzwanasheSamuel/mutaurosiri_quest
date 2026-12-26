import { readFileSync } from 'node:fs';
import { RulesTestEnvironment, assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Firestore, addDoc, collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { BASE_DATA } from '@/data/mutaurosiri';
import { fromItem } from '@/lib/content';

const APP = 'apps/mutaurosiri';
const OWNER = 'takudzwanashesamuel@gmail.com';
let env: RulesTestEnvironment;

const saying = fromItem('proverbs', BASE_DATA.proverbs[0]);
const NAMES: Record<string, string> = { ada: 'Ada', ben: 'Ben', cato: 'Cato', nia: 'Nia' };
const as = (uid: string, token: object = {}) =>
  env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true, ...token }).firestore() as unknown as Firestore;
const nobody = () => env.unauthenticatedContext().firestore() as unknown as Firestore;
const at = (db: Firestore, path: string) => doc(db, `${APP}/${path}`);
const signed = (uid: string) => ({ by: uid, byName: NAMES[uid], at: serverTimestamp() });
const draft = (uid: string, over: object = {}) => ({ kind: 'edit', content: saying, status: 'submitted', ...signed(uid), ...over });

/** The three writes that make up an approval, with room to tamper with each. */
function approve(uid: string, { id = '1', by = 'ada', content = saying as object | null, live = saying as object, removed = false, items = {}, keepDraft = false, skipLive = false } = {}) {
  const db = as(uid);
  const batch = writeBatch(db);
  batch.set(at(db, `sayings/${id}`), { content, removed, by, byName: NAMES[by], approvedBy: uid, approvedByName: NAMES[uid], approvedAt: serverTimestamp() });
  if (!skipLive) batch.set(at(db, 'public/content'), { items: { [id]: live, ...items }, showUnchecked: true, changed: id });
  if (!keepDraft) batch.delete(at(db, `drafts/${id}`));
  return batch.commit();
}

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-mutaurosiri', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
afterAll(() => env?.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore() as unknown as Firestore;
    for (const [uid, role] of [['ada', 'reviewer'], ['ben', 'reviewer'], ['cato', 'admin'], ['nia', 'pending']])
      await setDoc(at(db, `users/${uid}`), { uid, email: `${uid}@example.com`, name: NAMES[uid], role, createdAt: 1 });
  });
});

describe('accounts', () => {
  const profile = (over: object = {}) => ({ uid: 'zoe', email: 'zoe@example.com', name: 'Zoe', role: 'pending', createdAt: 1, ...over });

  it('starts new people without access', async () => {
    await assertSucceeds(setDoc(at(as('zoe'), 'users/zoe'), profile()));
    await assertFails(getDocs(collection(as('zoe'), `${APP}/sayings`)));
  });
  it('refuses a borrowed email, a chosen role, or an unconfirmed address', async () => {
    await assertFails(setDoc(at(as('zoe'), 'users/zoe'), profile({ email: 'someone@else.com' })));
    await assertFails(setDoc(at(as('zoe'), 'users/zoe'), profile({ role: 'reviewer' })));
    await assertFails(setDoc(at(as('zoe'), 'users/zoe'), profile({ role: 'admin' })));
    await assertFails(setDoc(at(as('zoe', { email_verified: false }), 'users/zoe'), profile()));
  });
  it('makes the owner an admin only once the email is confirmed', async () => {
    const mine = profile({ email: OWNER, role: 'admin' });
    await assertFails(setDoc(at(as('zoe', { email: OWNER, email_verified: false }), 'users/zoe'), mine));
    await assertSucceeds(setDoc(at(as('zoe', { email: OWNER }), 'users/zoe'), mine));
  });
  it('lets only admins change roles, and never their own', async () => {
    await assertFails(updateDoc(at(as('nia'), 'users/nia'), { role: 'reviewer' }));
    await assertFails(updateDoc(at(as('ada'), 'users/nia'), { role: 'reviewer' }));
    await assertFails(updateDoc(at(as('cato'), 'users/cato'), { role: 'reviewer' }));
    await assertFails(updateDoc(at(as('cato'), 'users/nia'), { name: 'Other' }));
    await assertSucceeds(updateDoc(at(as('cato'), 'users/nia'), { role: 'reviewer' }));
  });
});

describe('drafts', () => {
  it('are for reviewers, signed with their own name', async () => {
    await assertSucceeds(setDoc(at(as('ada'), 'drafts/1'), draft('ada')));
    await assertFails(setDoc(at(as('nia'), 'drafts/1'), draft('nia')));
    await assertFails(setDoc(at(as('ada'), 'drafts/1'), draft('ben')));
    await assertFails(setDoc(at(as('ada'), 'drafts/1'), draft('ada', { byName: 'Ben' })));
    await assertFails(getDoc(at(nobody(), 'drafts/1')));
  });
  it('may be unfinished, but not when sent', async () => {
    const half = { ...saying, explanation: '' };
    await assertSucceeds(setDoc(at(as('ada'), 'drafts/1'), draft('ada', { content: half, status: 'open' })));
    await assertFails(setDoc(at(as('ada'), 'drafts/1'), draft('ada', { content: half })));
    for (const bad of [{ id: 2 }, { genre: 'songs' }, { image: 'https://example.com/a.png' }, { difficulty: 9 }, { sources: '' }, { extra: 1 }])
      await assertFails(setDoc(at(as('ada'), 'drafts/1'), draft('ada', { content: { ...saying, ...bad } })));
  });
  it('can be sent back by someone else, with a reason', async () => {
    await setDoc(at(as('ada'), 'drafts/1'), draft('ada'));
    await assertFails(updateDoc(at(as('ada'), 'drafts/1'), { status: 'returned', reason: 'x', returnedBy: 'Ada' }));
    await assertFails(updateDoc(at(as('ben'), 'drafts/1'), { status: 'returned', reason: '', returnedBy: 'Ben' }));
    await assertFails(deleteDoc(at(as('ben'), 'drafts/1')));
    await assertSucceeds(updateDoc(at(as('ben'), 'drafts/1'), { status: 'returned', reason: 'Check the spelling', returnedBy: 'Ben' }));
    await assertSucceeds(deleteDoc(at(as('ada'), 'drafts/1')));
  });
});

describe('approval', () => {
  beforeEach(() => setDoc(at(as('ada'), 'drafts/1'), draft('ada')));

  it('publishes someone else’s draft', async () => {
    await assertSucceeds(approve('ben'));
    await assertSucceeds(getDoc(at(nobody(), 'public/content')));
  });
  it('refuses the writer, even an admin, and people without access', async () => {
    await assertFails(approve('ada'));
    await assertFails(approve('nia'));
    await setDoc(at(as('cato'), 'drafts/1'), draft('cato'));
    await assertFails(approve('cato', { by: 'cato' }));
  });
  it('refuses anything that differs from the draft', async () => {
    const other = { ...saying, explanation: 'Slipped in' };
    await assertFails(approve('ben', { content: other, live: other }));
    await assertFails(approve('ben', { live: other }));
    await assertFails(approve('ben', { items: { 2: { ...saying, id: 2 } } }));
    await assertFails(approve('ben', { keepDraft: true }));
    await assertFails(approve('ben', { skipLive: true }));
    await assertFails(approve('ben', { removed: true, content: null, live: { removed: true } }));
  });
  it('refuses a draft that has not been sent, or is not there', async () => {
    await setDoc(at(as('ada'), 'drafts/1'), draft('ada', { status: 'open' }));
    await assertFails(approve('ben'));
    await deleteDoc(at(as('ada'), 'drafts/1'));
    await assertFails(approve('ben'));
  });
  it('makes whoever edits a draft its writer', async () => {
    await assertSucceeds(setDoc(at(as('ben'), 'drafts/1'), draft('ben')));
    await assertFails(approve('ben', { by: 'ben' }));
    await assertSucceeds(approve('ada', { by: 'ben' }));
  });
  it('removes a saying the same way, and leaves the others alone', async () => {
    await approve('ben');
    await setDoc(at(as('ada'), 'drafts/2'), draft('ada', { kind: 'remove', content: null }));
    await assertFails(approve('ben', { id: '2', content: null, removed: true, live: { removed: true } }));
    await assertSucceeds(approve('ben', { id: '2', content: null, removed: true, live: { removed: true }, items: { 1: saying } }));
  });
});

describe('what players read', () => {
  it('cannot be written directly', async () => {
    const live = { items: { 1: saying }, showUnchecked: true, changed: '1' };
    for (const uid of ['ada', 'cato', 'nia']) await assertFails(setDoc(at(as(uid), 'public/content'), live));
    await assertFails(setDoc(at(nobody(), 'public/content'), live));
  });
  it('lets only admins choose whether unchecked sayings are played', async () => {
    const start = { items: {}, showUnchecked: false, changed: '' };
    await assertFails(setDoc(at(as('ada'), 'public/content'), start));
    await assertSucceeds(setDoc(at(as('cato'), 'public/content'), start));
    await assertFails(updateDoc(at(as('ada'), 'public/content'), { showUnchecked: true }));
    await assertSucceeds(updateDoc(at(as('cato'), 'public/content'), { showUnchecked: true }));
  });
  it('keeps pictures as they were approved', async () => {
    const pic = { data: 'AAAA', type: 'image/webp', ...signed('ada') };
    await assertSucceeds(setDoc(at(as('ada'), 'media/abcdefghij12'), pic));
    await assertSucceeds(getDoc(at(nobody(), 'media/abcdefghij12')));
    await assertFails(getDocs(collection(nobody(), `${APP}/media`)));
    await assertFails(setDoc(at(as('ada'), 'media/abcdefghij12'), { ...pic, data: 'BBBB' }));
    await assertFails(setDoc(at(as('ada'), 'media/klmnopqrst34'), { ...pic, type: 'image/svg+xml' }));
  });
});

describe('comments and history', () => {
  it('are signed, and history cannot be rewritten', async () => {
    await assertSucceeds(addDoc(collection(as('ada'), `${APP}/notes`), { sayingId: '1', text: 'Hi', ...signed('ada') }));
    await assertFails(addDoc(collection(as('ada'), `${APP}/notes`), { sayingId: '1', text: 'Hi', ...signed('ben') }));
    const entry = await addDoc(collection(as('ada'), `${APP}/history`), { sayingId: '1', summary: 'Did it', ...signed('ada') });
    await assertFails(updateDoc(at(as('ada'), `history/${entry.id}`), { summary: 'Did not' }));
    await assertFails(deleteDoc(at(as('cato'), `history/${entry.id}`)));
  });
});

describe('Nhaka Mutupo, in the same database', () => {
  it('keeps working as before', async () => {
    await env.withSecurityRulesDisabled(async ctx => {
      const db = ctx.firestore() as unknown as Firestore;
      await setDoc(doc(db, 'users/rev'), { uid: 'rev', role: 'reviewer' });
      await setDoc(doc(db, 'totems/mhofu'), { id: 'mhofu', status: 'verified' });
      await setDoc(doc(db, 'totems/dziva'), { id: 'dziva', status: 'unresolved' });
    });
    await assertSucceeds(getDoc(doc(nobody(), 'totems/mhofu')));
    await assertFails(getDoc(doc(nobody(), 'totems/dziva')));
    await assertSucceeds(updateDoc(doc(as('rev'), 'totems/mhofu'), { status: 'pending' }));
    await assertFails(updateDoc(doc(nobody(), 'totems/mhofu'), { status: 'pending' }));
  });
  it('gives no access across the two apps', async () => {
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore() as unknown as Firestore, 'users/rev'), { uid: 'rev', role: 'admin' }));
    await assertFails(getDocs(collection(as('rev'), `${APP}/sayings`)));
    await assertFails(getDocs(collection(as('cato'), 'history')));
  });
});
