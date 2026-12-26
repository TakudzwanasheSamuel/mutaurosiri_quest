"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BASE_DATA, type MutaurosiriDataset, type MutaurosiriItem } from '@/data/mutaurosiri';
import { NOTHING_PUBLISHED, Published, buildContent, parsePublished } from '@/lib/content';
import { readJSON, writeJSON } from '@/lib/storage';

export const CONTENT_KEY = 'mutaurosiri_content_v1';

interface ContentValue {
  /** False until the copy saved on this device has been read. */
  ready: boolean;
  content: MutaurosiriDataset;
  byId: ReadonlyMap<number, MutaurosiriItem>;
  /** Newer content is held back until this is called, so a question never changes mid-round. */
  settle: () => void;
}

const Ctx = createContext<ContentValue | null>(null);

/** Starts with the last copy on this device, then fetches the latest approved content. */
export function ContentProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [published, setPublished] = useState<Published>(NOTHING_PUBLISHED);
  const [ready, setReady] = useState(false);
  const [arrived, setArrived] = useState(0);
  const incoming = useRef<Published | null>(null);

  useEffect(() => {
    setPublished(parsePublished(readJSON<unknown>(CONTENT_KEY, null)));
    setReady(true);
    let gone = false;
    fetch('/api/content')
      .then(res => (res.ok ? (res.json() as Promise<unknown>) : Promise.reject(new Error(String(res.status)))))
      .then(json => {
        if (gone) return;
        const latest = parsePublished(json);
        writeJSON(CONTENT_KEY, latest);
        incoming.current = latest;
        setArrived(n => n + 1);
      })
      .catch(() => {
        /* offline: keep the copy we have */
      });
    return () => {
      gone = true;
    };
  }, []);

  // A new identity each time content arrives, so whoever calls settle in an effect calls it again.
  const settle = useCallback(() => {
    if (!incoming.current) return;
    setPublished(incoming.current);
    incoming.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrived]);

  const content = useMemo(() => buildContent(BASE_DATA, published), [published]);
  const byId = useMemo(() => new Map(Object.values(content).flat().map(i => [i.id, i])), [content]);
  const value = useMemo(() => ({ ready, content, byId, settle }), [ready, content, byId, settle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useContent must be used within ContentProvider');
  return ctx;
}
