"use client";

import { useMutaurosiri } from '@/context/MutaurosiriContext';
import { CATEGORY_META, type MutaurosiriCategory } from '@/data/mutaurosiri';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/kit';
import s from './teacher.module.css';

const CATEGORIES: MutaurosiriCategory[] = ['proverbs', 'metaphors', 'ideophones'];

export default function TeacherPage() {
  const {
    addTeacherItem,
    exportTeacherJson,
    verifyTeacherPin,
    changeTeacherPin,
  } = useMutaurosiri();

  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [adminMsg, setAdminMsg] = useState('');

  const [newCategory, setNewCategory] =
    useState<MutaurosiriCategory>('proverbs');
  const [newDifficulty, setNewDifficulty] = useState('1');
  const [newPrompt, setNewPrompt] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newEnglish, setNewEnglish] = useState('');
  const [newAccept, setNewAccept] = useState('');
  const [newClue, setNewClue] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newImage, setNewImage] = useState('');

  const tryUnlock = () => {
    if (verifyTeacherPin(pin)) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN.');
    }
  };

  const onAdd = () => {
    const err = addTeacherItem({
      category: newCategory,
      prompt: newPrompt,
      answer: newAnswer,
      clue: newClue,
      english: newEnglish,
      explanation: newExplanation,
      difficulty: Number(newDifficulty) || 1,
      image: newImage,
      accept: newAccept,
    });
    if (err) {
      setAdminMsg(err);
      return;
    }
    setAdminMsg('New item added and saved in this browser.');
    setNewPrompt('');
    setNewAnswer('');
    setNewClue('');
    setNewEnglish('');
    setNewExplanation('');
    setNewImage('');
    setNewAccept('');
  };

  const onChangePin = () => {
    const next = window.prompt('Enter a new teacher PIN:');
    if (!next?.trim()) return;
    changeTeacherPin(next.trim());
    setAdminMsg('Teacher PIN changed.');
  };

  return (
    <main className={s.screen}>
      <Link href="/" className={s.back}>
        Back to the app
      </Link>
      <h1>Teacher panel</h1>
      <p className={s.intro}>
        Add learning items, stored in this browser. The PIN is <strong>1234</strong> until you change it.
      </p>

      {!unlocked ? (
        <form
          className={s.unlock}
          onSubmit={e => {
            e.preventDefault();
            tryUnlock();
          }}
        >
          <div className={s.field}>
            <label htmlFor="teacher-pin">Teacher PIN</label>
            <input id="teacher-pin" type="password" value={pin} onChange={e => setPin(e.target.value)} />
          </div>
          <Button type="submit">Unlock</Button>
          {pinError && (
            <p className={s.error} role="alert">
              {pinError}
            </p>
          )}
        </form>
      ) : (
        <>
          <div className={s.form}>
            <div className={s.field}>
              <label htmlFor="t-category">Category</label>
              <select id="t-category" value={newCategory} onChange={e => setNewCategory(e.target.value as MutaurosiriCategory)}>
                {CATEGORIES.map(id => (
                  <option key={id} value={id}>
                    {CATEGORY_META[id].label}
                  </option>
                ))}
              </select>
            </div>
            <div className={s.field}>
              <label htmlFor="t-difficulty">Difficulty</label>
              <select id="t-difficulty" value={newDifficulty} onChange={e => setNewDifficulty(e.target.value)}>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </select>
            </div>
            <div className={s.field}>
              <label htmlFor="t-prompt">Prompt</label>
              <input id="t-prompt" value={newPrompt} onChange={e => setNewPrompt(e.target.value)} />
            </div>
            <div className={s.field}>
              <label htmlFor="t-answer">Answer</label>
              <input id="t-answer" value={newAnswer} onChange={e => setNewAnswer(e.target.value)} />
            </div>
            <div className={s.field}>
              <label htmlFor="t-english">English meaning</label>
              <input id="t-english" value={newEnglish} onChange={e => setNewEnglish(e.target.value)} />
            </div>
            <div className={s.field}>
              <label htmlFor="t-accept">Accepted alternatives (comma-separated)</label>
              <input id="t-accept" value={newAccept} onChange={e => setNewAccept(e.target.value)} />
            </div>
            <div className={s.field}>
              <label htmlFor="t-clue">Clue</label>
              <textarea id="t-clue" rows={2} value={newClue} onChange={e => setNewClue(e.target.value)} />
            </div>
            <div className={s.field}>
              <label htmlFor="t-explanation">Explanation</label>
              <textarea id="t-explanation" rows={2} value={newExplanation} onChange={e => setNewExplanation(e.target.value)} />
            </div>
            <div className={s.field}>
              <label htmlFor="t-image">Image URL or local path</label>
              <input id="t-image" value={newImage} onChange={e => setNewImage(e.target.value)} placeholder="Example: /mutaurosiri/my_image.svg" />
            </div>
          </div>
          <div className={s.actions}>
            <Button onClick={onAdd}>Add learning item</Button>
            <Button variant="secondary" onClick={exportTeacherJson}>
              Export teacher content
            </Button>
            <Button variant="secondary" onClick={onChangePin}>
              Change PIN
            </Button>
          </div>
          {adminMsg && (
            <p className={s.message} role="status">
              {adminMsg}
            </p>
          )}
        </>
      )}
    </main>
  );
}
