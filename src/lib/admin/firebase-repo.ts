"use client";

/** Every call to Firebase. Loaded only on the admin side, so players never download it. */

import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  onIdTokenChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { NOTHING_PUBLISHED, Published, parsePublished } from '@/lib/content';
import { OWNERS, ROOT, firebaseConfig } from '@/lib/firebase-config';
import type { AdminRepo, Approved, Draft, HistoryItem, Note, Profile } from './types';

const ms = (v: unknown) => (v instanceof Timestamp ? v.toMillis() : 0);

export function createFirebaseRepo(): AdminRepo {
  const app = initializeApp(firebaseConfig, 'mutaurosiri-admin');
  const auth = getAuth(app);
  // Some school networks block Firestore's streaming connection. This falls back to one that gets through.
  const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  const col = (name: string) => collection(db, `${ROOT}/${name}`);
  const at = (name: string, id: string) => doc(db, `${ROOT}/${name}/${id}`);
  const published = at('public', 'content');

  const signed = (me: Profile) => ({ by: me.uid, byName: me.name, at: serverTimestamp() });
  const log = (sayingId: string, summary: string, me: Profile) => ({ sayingId, summary: summary.slice(0, 300), ...signed(me) });

  return {
    onAccount: async cb =>
      onIdTokenChanged(auth, u => cb(u ? { uid: u.uid, email: u.email ?? '', name: u.displayName ?? '', emailVerified: u.emailVerified } : null)),
    signInWithGoogle: async () => void (await signInWithPopup(auth, new GoogleAuthProvider())),
    signIn: async (email, password) => void (await signInWithEmailAndPassword(auth, email.trim(), password)),
    signUp: async (name, email, password) => {
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(user, { displayName: name.trim() });
      await sendEmailVerification(user);
    },
    resetPassword: email => sendPasswordResetEmail(auth, email.trim()),
    sendVerification: async () => {
      if (auth.currentUser) await sendEmailVerification(auth.currentUser);
    },
    refreshAccount: async () => {
      await auth.currentUser?.reload();
      await auth.currentUser?.getIdToken(true);
    },
    signOut: () => signOut(auth),

    profile: async account => {
      const ref = at('users', account.uid);
      const saved = await getDoc(ref);
      if (saved.exists()) return saved.data() as Profile;
      const profile: Profile = {
        uid: account.uid,
        email: account.email,
        name: (account.name || account.email.split('@')[0]).slice(0, 80),
        role: OWNERS.includes(account.email) ? 'admin' : 'pending',
        createdAt: Date.now(),
      };
      await setDoc(ref, profile);
      return profile;
    },
    people: async () => (await getDocs(col('users'))).docs.map(d => d.data() as Profile).sort((a, b) => b.createdAt - a.createdAt),
    setRole: async (person, role, me) => {
      const batch = writeBatch(db);
      batch.update(at('users', person.uid), { role });
      batch.set(doc(col('history')), log('', `${person.name} is now ${role === 'pending' ? 'waiting for access' : role}`, me));
      await batch.commit();
    },

    load: async () => {
      const [drafts, approved, live] = await Promise.all([getDocs(col('drafts')), getDocs(col('sayings')), getDoc(published)]);
      return {
        drafts: drafts.docs.map(d => ({ ...d.data(), id: d.id, at: ms(d.data().at) }) as Draft),
        approved: approved.docs.map(d => ({ ...d.data(), id: d.id, approvedAt: ms(d.data().approvedAt) }) as Approved),
        published: live.exists() ? parsePublished(live.data()) : NOTHING_PUBLISHED,
      };
    },
    saveDraft: async (id, change, submit, me) => {
      const batch = writeBatch(db);
      batch.set(at('drafts', id), { ...change, status: submit ? 'submitted' : 'open', ...signed(me) });
      if (submit) batch.set(doc(col('history')), log(id, change.kind === 'remove' ? 'Asked for this saying to be removed' : 'Sent a change for approval', me));
      await batch.commit();
    },
    discardDraft: async (draft, me) => {
      const batch = writeBatch(db);
      batch.delete(at('drafts', draft.id));
      batch.set(doc(col('history')), log(draft.id, `Discarded a change by ${draft.byName}`, me));
      await batch.commit();
    },
    returnDraft: async (draft, reason, me) => {
      const batch = writeBatch(db);
      batch.update(at('drafts', draft.id), { status: 'returned', reason, returnedBy: me.name });
      batch.set(doc(col('history')), log(draft.id, `Sent back the change by ${draft.byName}: ${reason}`, me));
      await batch.commit();
    },
    approve: (draft, me) =>
      runTransaction(db, async tx => {
        const ref = at('drafts', draft.id);
        const [now, live] = [await tx.get(ref), await tx.get(published)];
        const d = now.data();
        if (!d || d.status !== 'submitted' || ms(d.at) !== draft.at) throw new Error('This change was edited or handled by someone else. Reload and look again.');
        const removed = d.kind === 'remove';
        const before = live.exists() ? (live.data() as Published) : NOTHING_PUBLISHED;
        tx.set(at('sayings', draft.id), {
          content: d.content,
          removed,
          by: d.by,
          byName: d.byName,
          approvedBy: me.uid,
          approvedByName: me.name,
          approvedAt: serverTimestamp(),
        });
        tx.set(published, {
          items: { ...before.items, [draft.id]: removed ? { removed: true } : d.content },
          showUnchecked: before.showUnchecked,
          changed: draft.id,
        });
        tx.delete(ref);
        tx.set(doc(col('history')), log(draft.id, removed ? `Approved removing this saying, asked for by ${d.byName}` : `Approved the change by ${d.byName}`, me));
      }),
    setShowUnchecked: async (on, me) => {
      const batch = writeBatch(db);
      if ((await getDoc(published)).exists()) batch.update(published, { showUnchecked: on });
      else batch.set(published, { items: {}, showUnchecked: on, changed: '' });
      batch.set(doc(col('history')), log('', on ? 'Unchecked sayings can be played' : 'Only approved sayings can be played', me));
      await batch.commit();
    },

    addPicture: async (picture, me) => `/media/${(await addDoc(col('media'), { ...picture, ...signed(me) })).id}`,
    notes: async sayingId =>
      (await getDocs(query(col('notes'), where('sayingId', '==', sayingId)))).docs
        .map(d => ({ ...d.data(), id: d.id, at: ms(d.data().at) }) as Note)
        .sort((a, b) => a.at - b.at),
    addNote: async (sayingId, text, me) => void (await addDoc(col('notes'), { sayingId, text: text.trim(), ...signed(me) })),
    history: async sayingId => {
      const q = sayingId ? query(col('history'), where('sayingId', '==', sayingId)) : query(col('history'), orderBy('at', 'desc'), limit(100));
      return (await getDocs(q)).docs.map(d => ({ ...d.data(), id: d.id, at: ms(d.data().at) }) as HistoryItem).sort((a, b) => b.at - a.at);
    },
  };
}
