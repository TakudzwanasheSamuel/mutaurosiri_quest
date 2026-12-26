"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BASE_DATA, type MutaurosiriCategory, type MutaurosiriDataset, type MutaurosiriItem } from '@/data/mutaurosiri';
import { getTeacherPin, loadCustomData, mergeDataset, nextItemId, saveCustomData, setTeacherPin } from '@/lib/mutaurosiri-utils';

export interface TeacherItemFields {
  category: MutaurosiriCategory;
  prompt: string;
  answer: string;
  clue: string;
  english: string;
  explanation: string;
  difficulty: number;
  image: string;
  accept: string;
}

interface ContentValue {
  /** False until sayings saved on this device have been read. */
  ready: boolean;
  content: MutaurosiriDataset;
  byId: ReadonlyMap<number, MutaurosiriItem>;
  addTeacherItem: (fields: TeacherItemFields) => string | null;
  exportTeacherJson: () => void;
  verifyTeacherPin: (pin: string) => boolean;
  changeTeacherPin: (pin: string) => void;
}

const Ctx = createContext<ContentValue | null>(null);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<MutaurosiriDataset>(BASE_DATA);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setContent(mergeDataset(BASE_DATA, loadCustomData()));
    setReady(true);
  }, []);

  const byId = useMemo(() => new Map(Object.values(content).flat().map(i => [i.id, i])), [content]);

  const addTeacherItem = useCallback((fields: TeacherItemFields): string | null => {
    const { category, accept: acceptRaw, difficulty, ...text } = fields;
    if (Object.values(text).some(v => !v.trim())) {
      return 'Please complete all required fields, including the image path.';
    }
    const custom = loadCustomData();
    const accept = acceptRaw
      .split(',')
      .map(a => a.trim())
      .filter(Boolean);
    const item: MutaurosiriItem = {
      id: nextItemId(mergeDataset(BASE_DATA, custom)),
      ...text,
      image: text.image.trim(),
      difficulty: difficulty || 1,
      ...(accept.length ? { accept } : {}),
    };
    custom[category] = [...(custom[category] ?? []), item];
    saveCustomData(custom);
    setContent(mergeDataset(BASE_DATA, custom));
    return null;
  }, []);

  const exportTeacherJson = useCallback(() => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(loadCustomData(), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mutaurosiri_teacher_content.json';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const verifyTeacherPin = useCallback((pin: string) => pin.trim() === getTeacherPin(), []);
  const changeTeacherPin = useCallback((pin: string) => setTeacherPin(pin.trim()), []);

  const value = useMemo(
    () => ({ ready, content, byId, addTeacherItem, exportTeacherJson, verifyTeacherPin, changeTeacherPin }),
    [ready, content, byId, addTeacherItem, exportTeacherJson, verifyTeacherPin, changeTeacherPin],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useContent must be used within ContentProvider');
  return ctx;
}
