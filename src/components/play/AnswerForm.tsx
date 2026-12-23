"use client";

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { MutaurosiriCategory } from '@/data/mutaurosiri';
import { Button, Txt } from '@/components/kit';
import s from './AnswerForm.module.css';

/**
 * Where the learner answers. Typing for now; the play screen only needs
 * `onAnswer`, so another way of answering can take this component's place.
 */
export function AnswerForm({ genre, onAnswer }: Readonly<{ genre: MutaurosiriCategory; onAnswer: (answer: string) => void }>) {
  const { say } = useApp();
  const [answer, setAnswer] = useState('');
  return (
    <form
      className={s.form}
      onSubmit={e => {
        e.preventDefault();
        if (answer.trim()) onAnswer(answer);
      }}
    >
      <label className={s.label} htmlFor="answer">
        <Txt k={`ask.${genre}`} inline />
      </label>
      <input
        id="answer"
        className={s.input}
        value={answer}
        onChange={e => setAnswer(e.target.value)}
        placeholder={say('answerLabel')}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
      />
      <Button type="submit" block disabled={!answer.trim()}>
        <Txt k="check" inline />
      </Button>
    </form>
  );
}
