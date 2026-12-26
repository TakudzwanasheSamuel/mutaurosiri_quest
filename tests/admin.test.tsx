import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { AdminApp } from '@/components/admin/AdminApp';
import { friendly } from '@/components/admin/friendly';
import type { Account, Role } from '@/lib/admin/types';
import type { Saying } from '@/lib/content';
import { FakeDatabase } from './fake-repo';
import { chooseLanguage, renderApp } from './helpers';

const user = userEvent.setup();
const press = async (name: RegExp | string) => user.click(await screen.findByRole('button', { name }));
let db: FakeDatabase;

const account = (name: string, emailVerified = true): Account => ({ uid: name.toLowerCase(), name, email: `${name.toLowerCase()}@example.com`, emailVerified });
function member(name: string, role: Role) {
  const a = account(name);
  db.people.set(a.uid, { uid: a.uid, email: a.email, name, role, createdAt: 1 });
  return a;
}
/** Swaps who is sitting at the computer. */
function signInAs(a: Account | null) {
  cleanup();
  renderApp(<AdminApp repo={db.as(a)} />);
}

beforeEach(() => {
  db = new FakeDatabase();
  chooseLanguage('en');
});

describe('getting in', () => {
  it('asks strangers to sign in, and explains a wrong password', async () => {
    signInAs(null);
    await user.type(await screen.findByLabelText('Email'), 'a@b.c');
    await user.type(screen.getByLabelText('Password'), 'nope');
    await press('Sign in');
    expect(await screen.findByRole('alert')).toHaveTextContent('do not match an account');
  });

  it('needs a name and a long enough password for a new account', async () => {
    signInAs(null);
    await press('Create an account');
    await press('Create account');
    expect(screen.getByRole('alert')).toHaveTextContent('Tell us your name');
    await user.type(screen.getByLabelText('Your name'), 'Rudo');
    await user.type(screen.getByLabelText('Password'), 'short');
    await press('Create account');
    expect(screen.getByRole('alert')).toHaveTextContent('at least 8 characters');
  });

  it('waits for a confirmed email, then for an admin', async () => {
    signInAs(account('Rudo', false));
    expect(await screen.findByText('Confirm your email')).toBeInTheDocument();
    expect(db.people.size).toBe(0);
    await press('I have confirmed it');
    expect(await screen.findByText('Waiting for access')).toBeInTheDocument();
    expect(screen.queryByText('Sayings')).not.toBeInTheDocument();
  });

  it('lets an admin give access, but not change their own', async () => {
    const taku = member('Taku', 'admin');
    member('Rudo', 'pending');
    signInAs(taku);
    await press('People');
    await user.selectOptions(await screen.findByLabelText('Access for Rudo'), 'reviewer');
    await waitFor(() => expect(db.people.get('rudo')!.role).toBe('reviewer'));
    expect(screen.queryByLabelText('Access for Taku')).not.toBeInTheDocument();
  });

  it('keeps people and settings from reviewers', async () => {
    signInAs(member('Rudo', 'reviewer'));
    expect(await screen.findByText(/0 approved, 15 not checked yet/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'People' })).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});

describe('two people for every change', () => {
  it('writes, shows what would change, and publishes only when someone else approves', async () => {
    const taku = member('Taku', 'admin');
    const rudo = member('Rudo', 'reviewer');
    signInAs(taku);
    await press(/Kure kwegava/);
    const meaning = screen.getByLabelText('What it means');
    await user.clear(meaning);
    await user.type(meaning, 'Desire carries people far.');
    await press('Send for approval');
    expect(await screen.findByText('Waiting for approval, you')).toBeInTheDocument();
    expect(db.published.items).toEqual({});

    await press(/Kure kwegava/);
    expect(screen.getByText('Someone else needs to approve this.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Approve/ })).not.toBeInTheDocument();

    signInAs(rudo);
    await press('To approve (1)');
    await press(/Kure kwegava/);
    expect(screen.getByText('People will go to any length for what they really want.', { selector: 'del' })).toBeInTheDocument();
    expect(screen.getByText('Desire carries people far.', { selector: 'ins' })).toBeInTheDocument();
    await press('Approve and publish');
    await waitFor(() => expect((db.published.items[5] as Saying).explanation).toBe('Desire carries people far.'));
    expect(await screen.findByText('Nothing is waiting.')).toBeInTheDocument();
  });

  it('sends a change back with a reason the writer sees', async () => {
    const taku = member('Taku', 'admin');
    const rudo = member('Rudo', 'reviewer');
    signInAs(taku);
    await press(/Kudya danga/);
    await press('Ask to remove it');
    signInAs(rudo);
    await press(/Kudya danga/);
    expect(screen.getByRole('button', { name: 'Send back' })).toBeDisabled();
    await user.type(screen.getByLabelText('Or say what needs fixing'), 'This one is well known.');
    await press('Send back');
    signInAs(taku);
    await press(/Kudya danga/);
    expect(screen.getByText(/Sent back by Rudo: This one is well known\./)).toBeInTheDocument();
    await press('Discard this change');
    await waitFor(() => expect(db.drafts.size).toBe(0));
  });

  it('refuses to approve a draft that changed after it was opened', async () => {
    const rudo = member('Rudo', 'reviewer');
    const taku = db.as(member('Taku', 'admin'));
    const me = db.people.get('taku')!;
    await taku.saveDraft('7', { kind: 'remove', content: null }, true, me);
    signInAs(rudo);
    await press(/Kudya danga/);
    await taku.saveDraft('7', { kind: 'remove', content: null }, true, me);
    await press('Approve and remove');
    expect(await screen.findByRole('alert')).toHaveTextContent('edited or handled by someone else');
    expect(db.published.items).toEqual({});
  });
});

describe('writing a saying', () => {
  it('saves unfinished work, but sends only a complete one', async () => {
    signInAs(member('Taku', 'admin'));
    await press('Add a saying');
    expect(screen.getByRole('button', { name: 'Send for approval' })).toBeDisabled();
    expect(screen.getByText('Choose a picture.')).toBeInTheDocument();
    for (const [label, value] of [
      ['Saying', 'Chara chimwe'],
      ['Answer', 'hachitswanyi inda'],
      ['Other accepted answers, separated by commas', 'hachitswanyi inda yese, '],
      ['In English', 'One thumb cannot crush a louse.'],
      ['What it means', 'People need each other.'],
      ['Hint', 'Think of your hands.'],
    ])
      await user.type(screen.getByLabelText(label), value);
    await press('Save as draft');
    await waitFor(() => expect([...db.drafts.values()][0]?.status).toBe('open'));
    await press(/Chara chimwe/);
    await press('hare_grass.svg');
    await user.type(screen.getByLabelText('Source'), 'My grandmother');
    await press('Send for approval');
    await waitFor(() => expect([...db.drafts.values()][0].status).toBe('submitted'));
    expect([...db.drafts.values()][0].content).toMatchObject({ prompt: 'Chara chimwe', accept: ['hachitswanyi inda yese'], image: '/mutaurosiri/hare_grass.svg' });
  });

  it('sends every unchecked saying at once, and controls whether they can be played', async () => {
    signInAs(member('Taku', 'admin'));
    await press(/Send all 15 unchecked/);
    await waitFor(() => expect(db.drafts.size).toBe(15));
    await user.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(db.published.showUnchecked).toBe(false));
  });

  it('finds, comments and prints', async () => {
    signInAs(member('Rudo', 'reviewer'));
    await user.type(await screen.findByLabelText('Search'), 'jackal');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await press(/Kure kwegava/);
    await user.type(screen.getByLabelText('Add a comment'), 'Is it tsubvu?');
    await press('Post comment');
    expect(await screen.findByText('Is it tsubvu?')).toBeInTheDocument();
    await press('Review sheet');
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(16);
  });
});

describe('error messages', () => {
  it.each([
    [{ code: 'auth/unauthorized-domain' }, /not allowed to sign in yet/],
    [{ code: 'permission-denied' }, /rules in firestore\.rules/],
    [new Error('Plain words'), /^Plain words$/],
    [undefined, /Something went wrong/],
  ])('%j', (e, text) => expect(friendly(e)).toMatch(text));
});
