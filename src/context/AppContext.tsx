"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Lang, StringKey, Translated, Vars, plain, translate } from '@/lib/i18n';
import { readJSON, writeJSON } from '@/lib/storage';

export const SETTINGS_KEY = 'mutaurosiri_settings_v1';

interface AppContextValue {
  /** False until the saved language has been read on the client. */
  ready: boolean;
  /** Null until the learner has chosen. */
  lang: Lang | null;
  setLang: (lang: Lang) => void;
  t: (key: StringKey, vars?: Vars) => Translated;
  say: (key: StringKey, vars?: Vars) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

const isLang = (v: unknown): v is Lang => v === 'en' || v === 'sn' || v === 'both';

export function AppProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [lang, setLangState] = useState<Lang | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = readJSON<{ lang?: unknown } | null>(SETTINGS_KEY, null)?.lang;
    if (isLang(saved)) setLangState(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (lang) document.documentElement.lang = lang === 'en' ? 'en' : 'sn';
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    writeJSON(SETTINGS_KEY, { lang: next });
  }, []);

  const shown = lang ?? 'both';
  const t = useCallback((key: StringKey, vars?: Vars) => translate(shown, key, vars), [shown]);
  const say = useCallback((key: StringKey, vars?: Vars) => plain(shown, key, vars), [shown]);

  const value = useMemo(() => ({ ready, lang, setLang, t, say }), [ready, lang, setLang, t, say]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
