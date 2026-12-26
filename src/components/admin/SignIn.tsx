"use client";

import { useState } from 'react';
import type { AdminRepo } from '@/lib/admin/types';
import { Card } from './AdminApp';
import { friendly } from './friendly';
import a from './admin.module.css';

type Mode = 'in' | 'up' | 'reset';
const TITLE: Record<Mode, string> = { in: 'Sign in', up: 'Create an account', reset: 'Reset your password' };
const ACTION: Record<Mode, string> = { in: 'Sign in', up: 'Create account', reset: 'Send reset link' };

export function SignIn({ repo }: Readonly<{ repo: AdminRepo }>) {
  const [mode, setMode] = useState<Mode>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await work();
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  };

  const submit = () =>
    run(async () => {
      if (mode === 'in') return repo.signIn(email, password);
      if (mode === 'reset') {
        await repo.resetPassword(email);
        return setMessage('If that email has an account, a reset link is on its way.');
      }
      if (!name.trim()) throw new Error('Tell us your name, so others know who made a change.');
      if (password.length < 8) throw new Error('Choose a password of at least 8 characters.');
      return repo.signUp(name, email, password);
    });

  return (
    <Card title={TITLE[mode]}>
      <p className={a.muted}>For the people who write and check the sayings in Mutaurosiri Quest.</p>
      {mode !== 'reset' && (
        <button type="button" className={a.btn} disabled={busy} onClick={() => run(() => repo.signInWithGoogle())}>
          Continue with Google
        </button>
      )}
      <form
        className={a.stack}
        noValidate
        onSubmit={e => {
          e.preventDefault();
          void submit();
        }}
      >
        {mode === 'up' && (
          <label className={a.field}>
            <span>Your name</span>
            <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={80} />
          </label>
        )}
        <label className={a.field}>
          <span>Email</span>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
        </label>
        {mode !== 'reset' && (
          <label className={a.field}>
            <span>Password</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} />
          </label>
        )}
        {error && (
          <p className={a.error} role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <button type="submit" className={a.ghost} disabled={busy}>
          {ACTION[mode]}
        </button>
      </form>
      <div className={a.row}>
        {(Object.keys(TITLE) as Mode[])
          .filter(m => m !== mode)
          .map(m => (
            <button key={m} type="button" className={a.link} onClick={() => setMode(m)}>
              {m === 'in' ? 'I have an account' : m === 'up' ? 'Create an account' : 'Forgot password'}
            </button>
          ))}
      </div>
    </Card>
  );
}
