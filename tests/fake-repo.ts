import type { Account, AdminRepo, Approved, Draft, HistoryItem, Note, Profile } from '@/lib/admin/types';
import type { Published } from '@/lib/content';

/** An in-memory database with the same promises as the real one, shared between the people using it. */
export class FakeDatabase {
  drafts = new Map<string, Draft>();
  approved = new Map<string, Approved>();
  published: Published = { items: {}, showUnchecked: true };
  people = new Map<string, Profile>();
  noteList: Note[] = [];
  log: HistoryItem[] = [];
  clock = 1;

  as(account: Account | null): AdminRepo & { emit: (a: Account | null) => void } {
    let listener: (a: Account | null) => void = () => undefined;
    const write = (sayingId: string, summary: string, me: Profile) => this.log.unshift({ id: String(this.clock), sayingId, summary, byName: me.name, at: this.clock++ });
    return {
      emit: a => listener(a),
      onAccount: async cb => {
        listener = cb;
        cb(account);
        return () => undefined;
      },
      signInWithGoogle: async () => undefined,
      signIn: async () => {
        throw Object.assign(new Error('x'), { code: 'auth/invalid-credential' });
      },
      signUp: async () => undefined,
      resetPassword: async () => undefined,
      sendVerification: async () => undefined,
      refreshAccount: async () => listener({ ...account!, emailVerified: true }),
      signOut: async () => listener(null),
      profile: async a => {
        const p = this.people.get(a.uid) ?? { uid: a.uid, email: a.email, name: a.name, role: 'pending' as const, createdAt: 1 };
        this.people.set(a.uid, p);
        return p;
      },
      people: async () => [...this.people.values()],
      setRole: async (p, role, me) => {
        this.people.set(p.uid, { ...p, role });
        write('', `${p.name} is now ${role}`, me);
      },
      load: async () => ({ drafts: [...this.drafts.values()], approved: [...this.approved.values()], published: this.published }),
      saveDraft: async (id, change, submit, me) => {
        this.drafts.set(id, { id, ...change, status: submit ? 'submitted' : 'open', by: me.uid, byName: me.name, at: this.clock++ });
      },
      discardDraft: async d => void this.drafts.delete(d.id),
      returnDraft: async (d, reason, me) => void this.drafts.set(d.id, { ...d, status: 'returned', reason, returnedBy: me.name }),
      approve: async (d, me) => {
        const now = this.drafts.get(d.id);
        if (!now || now.at !== d.at || now.by === me.uid) throw new Error('This change was edited or handled by someone else.');
        const removed = now.kind === 'remove';
        this.approved.set(d.id, { id: d.id, content: now.content, removed, byName: now.byName, approvedByName: me.name, approvedAt: this.clock++ });
        this.published = { ...this.published, items: { ...this.published.items, [d.id]: removed ? { removed: true } : now.content! } };
        this.drafts.delete(d.id);
        write(d.id, `Approved the change by ${now.byName}`, me);
      },
      setShowUnchecked: async on => {
        this.published = { ...this.published, showUnchecked: on };
      },
      addPicture: async () => '/media/abcdefghij12',
      notes: async id => this.noteList.filter(n => n.sayingId === id),
      addNote: async (sayingId, text, me) => void this.noteList.push({ id: String(this.clock), sayingId, text, by: me.uid, byName: me.name, at: this.clock++ }),
      history: async id => this.log.filter(h => !id || h.sayingId === id),
    };
  }
}
