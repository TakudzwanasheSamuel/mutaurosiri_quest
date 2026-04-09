"use client";

import { useMutaurosiri } from '@/context/MutaurosiriContext';
import { CATEGORY_META, type MutaurosiriCategory } from '@/data/mutaurosiri';
import Link from 'next/link';
import { useState } from 'react';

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
    <div className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full">
      <div className="mb-6 flex items-center justify-between gap-2 flex-wrap">
        <Link href="/" className="text-sm text-white/50 hover:text-white/80">
          ← Back to app
        </Link>
      </div>

      <div className="glass-panel p-5 mb-6">
        <h2 className="text-xl font-headline text-white mt-0 mb-2">
          Teacher / Admin Panel
        </h2>
        <p className="text-sm text-white/55 mb-4">
          Add learning items stored in this browser. Initial default PIN is{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/90 text-xs">
            1234
          </kbd>{' '}
          until you change it.
        </p>

        {!unlocked ? (
          <div className="space-y-3 max-w-sm">
            <label className="sr-only" htmlFor="teacher-pin">
              Teacher PIN
            </label>
            <input
              id="teacher-pin"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter teacher PIN"
              className="w-full rounded-xl px-4 py-2 bg-white/5 border border-white/15 text-white"
            />
            <button
              type="button"
              className="game-btn game-btn-primary"
              onClick={tryUnlock}
            >
              Unlock panel
            </button>
            {pinError && (
              <p className="text-sm text-red-300">{pinError}</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/60 mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as MutaurosiriCategory)
                  }
                  className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white"
                >
                  {CATEGORIES.map((id) => (
                    <option key={id} value={id} className="bg-[#0b1b3a]">
                      {CATEGORY_META[id].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">
                  Difficulty
                </label>
                <select
                  value={newDifficulty}
                  onChange={(e) => setNewDifficulty(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white"
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/60 mb-1">
                  Prompt
                </label>
                <input
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">
                  Answer
                </label>
                <input
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/60 mb-1">
                  English meaning
                </label>
                <input
                  value={newEnglish}
                  onChange={(e) => setNewEnglish(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">
                  Accepted alternatives (comma-separated)
                </label>
                <input
                  value={newAccept}
                  onChange={(e) => setNewAccept(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/60 mb-1">Clue</label>
              <textarea
                value={newClue}
                onChange={(e) => setNewClue(e.target.value)}
                rows={2}
                className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white resize-y"
              />
            </div>

            <div>
              <label className="block text-xs text-white/60 mb-1">
                Explanation
              </label>
              <textarea
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                rows={2}
                className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white resize-y"
              />
            </div>

            <div>
              <label className="block text-xs text-white/60 mb-1">
                Image URL or local path
              </label>
              <input
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="Example: /mutaurosiri/my_image.svg"
                className="w-full rounded-xl px-3 py-2 bg-white/5 border border-white/15 text-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="game-btn game-btn-primary"
                onClick={onAdd}
              >
                Add learning item
              </button>
              <button
                type="button"
                className="game-btn"
                onClick={exportTeacherJson}
              >
                Export teacher content
              </button>
              <button type="button" className="game-btn" onClick={onChangePin}>
                Change PIN
              </button>
            </div>

            {adminMsg && (
              <p className="text-sm text-white/70">{adminMsg}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
