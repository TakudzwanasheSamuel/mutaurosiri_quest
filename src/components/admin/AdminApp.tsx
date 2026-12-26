"use client";

import type React from 'react';
import { useEffect, useState } from 'react';
import type { Account, AdminRepo, Profile } from '@/lib/admin/types';
import { Shell } from './Shell';
import { SignIn } from './SignIn';
import { friendly } from './friendly';
import a from './admin.module.css';

/** The private side, at /admin. Nothing in the game links to it. */
export function AdminApp({ repo: given }: Readonly<{ repo?: AdminRepo }>) {
  const [repo, setRepo] = useState<AdminRepo | null>(given ?? null);
  /** Undefined until Firebase has said whether anyone is signed in. */
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [me, setMe] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (repo) return;
    import('@/lib/admin/firebase-repo').then(m => setRepo(m.createFirebaseRepo())).catch(e => setError(friendly(e)));
  }, [repo]);

  useEffect(() => {
    if (!repo) return;
    let stop: (() => void) | undefined;
    let gone = false;
    repo
      .onAccount(setAccount)
      .then(off => {
        if (gone) off();
        else stop = off;
      })
      .catch(e => setError(friendly(e)));
    return () => {
      gone = true;
      stop?.();
    };
  }, [repo]);

  const uid = account?.uid;
  const verified = account?.emailVerified;
  useEffect(() => {
    setMe(null);
    setError(null);
    if (!repo || !account || !verified) return;
    let gone = false;
    repo
      .profile(account)
      .then(p => !gone && setMe(p))
      .catch(e => !gone && setError(friendly(e)));
    return () => {
      gone = true;
    };
    // Only a different person, or a newly confirmed address, needs a fresh look.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo, uid, verified]);

  if (error)
    return (
      <Card title="Something went wrong">
        <p role="alert">{error}</p>
        <div className={a.row}>
          <button type="button" className={a.btn} onClick={() => window.location.reload()}>
            Try again
          </button>
          {account && (
            <button type="button" className={a.ghost} onClick={() => repo?.signOut()}>
              Sign out
            </button>
          )}
        </div>
      </Card>
    );
  if (!repo || account === undefined) return <Card title="Loading" />;
  if (!account) return <SignIn repo={repo} />;
  if (!account.emailVerified) return <ConfirmEmail repo={repo} account={account} />;
  if (!me) return <Card title="Loading" />;
  if (me.role === 'pending')
    return (
      <Card title="Waiting for access">
        <p>Thanks, {me.name}. An admin needs to approve your account before you can see the content.</p>
        <p className={a.muted}>Signed in as {me.email}</p>
        <div className={a.row}>
          <button type="button" className={a.btn} onClick={() => repo.profile(account).then(setMe).catch(e => setError(friendly(e)))}>
            Check again
          </button>
          <button type="button" className={a.ghost} onClick={() => repo.signOut()}>
            Sign out
          </button>
        </div>
      </Card>
    );
  return <Shell repo={repo} me={me} />;
}

export function Card({ title, children }: Readonly<{ title: string; children?: React.ReactNode }>) {
  return (
    <main className={a.center}>
      <div className={a.card}>
        <img src="/brand/emblem.webp" alt="" width={88} height={88} />
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}

function ConfirmEmail({ repo, account }: Readonly<{ repo: AdminRepo; account: Account }>) {
  const [message, setMessage] = useState<string | null>(null);
  const run = (work: () => Promise<void>, done: string) => () => {
    work()
      .then(() => setMessage(done))
      .catch(e => setMessage(friendly(e)));
  };
  return (
    <Card title="Confirm your email">
      <p>
        We sent a link to <strong>{account.email}</strong>. Open it, then come back here.
      </p>
      {message && <p role="status">{message}</p>}
      <div className={a.row}>
        <button type="button" className={a.btn} onClick={run(() => repo.refreshAccount(), 'Not confirmed yet. Check your inbox and spam folder.')}>
          I have confirmed it
        </button>
        <button type="button" className={a.ghost} onClick={run(() => repo.sendVerification(), 'Sent again.')}>
          Send it again
        </button>
        <button type="button" className={a.ghost} onClick={() => repo.signOut()}>
          Sign out
        </button>
      </div>
    </Card>
  );
}
