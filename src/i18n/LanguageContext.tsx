import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Locale } from '../types/portfolio';
import { en, type Dictionary } from './en';
import { id } from './id';

const STORAGE_KEY = 'yusuf-cinema-lang';

function resolveInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';

  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang')?.toLowerCase();
  if (queryLang === 'id' || queryLang === 'en') {
    try {
      window.localStorage.setItem(STORAGE_KEY, queryLang);
    } catch {
      // Ignore storage failures in private contexts
    }
    return queryLang;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'id' || stored === 'en') return stored;
  } catch {
    // Ignore storage failures
  }

  return 'en';
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(resolveInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
  }, [locale]);

  const value = useMemo<LanguageContextValue>(() => {
    const setLocale = (next: Locale) => setLocaleState(next);
    const toggleLocale = () => setLocaleState((prev) => (prev === 'en' ? 'id' : 'en'));
    return {
      locale,
      setLocale,
      toggleLocale,
      t: locale === 'id' ? id : en,
    };
  }, [locale]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
