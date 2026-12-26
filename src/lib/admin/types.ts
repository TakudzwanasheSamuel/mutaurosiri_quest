import type { Published, Saying } from '@/lib/content';

export type Role = 'pending' | 'reviewer' | 'admin';

export interface Account {
  uid: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

export interface Profile {
  uid: string;
  email: string;
  name: string;
  role: Role;
  createdAt: number;
}

/** A change waiting to be finished or approved. There is at most one for each saying. */
export interface Draft {
  id: string;
  kind: 'edit' | 'remove';
  content: Saying | null;
  /** open: still being written. submitted: waiting for someone else. returned: sent back with a reason. */
  status: 'open' | 'submitted' | 'returned';
  by: string;
  byName: string;
  at: number;
  reason?: string;
  returnedBy?: string;
}

/** The approved version of a saying, and the two people behind it. */
export interface Approved {
  id: string;
  content: Saying | null;
  removed: boolean;
  byName: string;
  approvedByName: string;
  approvedAt: number;
}

export interface Note {
  id: string;
  sayingId: string;
  text: string;
  by: string;
  byName: string;
  at: number;
}

export interface HistoryItem {
  id: string;
  sayingId: string;
  summary: string;
  byName: string;
  at: number;
}

export interface Snapshot {
  drafts: Draft[];
  approved: Approved[];
  published: Published;
}

/** Everything the admin side asks of the database. Tests use an in-memory version. */
export interface AdminRepo {
  onAccount(cb: (account: Account | null) => void): Promise<() => void>;
  signInWithGoogle(): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string): Promise<void>;
  resetPassword(email: string): Promise<void>;
  sendVerification(): Promise<void>;
  /** Checks again whether the address has been confirmed. */
  refreshAccount(): Promise<void>;
  signOut(): Promise<void>;

  /** The person's profile, created on first sign-in. New people wait for an admin. */
  profile(account: Account): Promise<Profile>;
  people(): Promise<Profile[]>;
  setRole(person: Profile, role: Role, me: Profile): Promise<void>;

  load(): Promise<Snapshot>;
  saveDraft(id: string, change: { kind: 'edit'; content: Saying } | { kind: 'remove'; content: null }, submit: boolean, me: Profile): Promise<void>;
  discardDraft(draft: Draft, me: Profile): Promise<void>;
  returnDraft(draft: Draft, reason: string, me: Profile): Promise<void>;
  /** Publishes someone else's draft. Fails if it changed since it was opened. */
  approve(draft: Draft, me: Profile): Promise<void>;
  setShowUnchecked(on: boolean, me: Profile): Promise<void>;

  /** Stores a picture and returns the path to use for it. */
  addPicture(picture: { data: string; type: string }, me: Profile): Promise<string>;
  notes(sayingId: string): Promise<Note[]>;
  addNote(sayingId: string, text: string, me: Profile): Promise<void>;
  history(sayingId?: string): Promise<HistoryItem[]>;
}
