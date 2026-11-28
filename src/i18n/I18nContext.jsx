import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import en from './en.json';
import am from './am.json';

const TRANSLATIONS = { en, am };
const STORAGE_KEY = 'hcn_lang';

const I18nContext = createContext(null);

function resolveKey(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'am' ? 'am' : 'en';
    } catch {
      return 'en';
    }
  });

  const setLang = useCallback((nextLang) => {
    const normalized = nextLang === 'am' ? 'am' : 'en';
    setLangState(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const t = useCallback(
    (key, params = {}) => {
      const template = resolveKey(TRANSLATIONS[lang], key) ?? resolveKey(en, key) ?? key;
      if (typeof template !== 'string') return key;
      return template.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
