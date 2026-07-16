import { createContext, createElement, useCallback, useContext, useMemo, useState } from 'react';
import sr from '../locales/sr.json';

// Adding a new language later is just: import en from '../locales/en.json'
// and add it here - every component already reads through t(), so no
// component changes are needed to support it.
const MESSAGES = { sr };
const DEFAULT_LOCALE = 'sr';

const TranslationContext = createContext(null);

function resolveKey(dict, key) {
  return key.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), dict);
}

function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

export function TranslationProvider({ children, defaultLocale = DEFAULT_LOCALE }) {
  const [locale, setLocale] = useState(defaultLocale);

  const t = useCallback(
    (key, vars) => {
      const dict = MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE];
      const value = resolveKey(dict, key);

      if (typeof value !== 'string') {
        if (import.meta.env.DEV) console.warn(`[i18n] Missing translation for key: "${key}"`);
        return key;
      }

      return interpolate(value, vars);
    },
    [locale],
  );

  // For list-type copy (e.g. a pricing tier's feature bullets) rather than
  // single strings - resolves to an array of strings, or [] if missing.
  const tList = useCallback(
    (key) => {
      const dict = MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE];
      const value = resolveKey(dict, key);

      if (!Array.isArray(value)) {
        if (import.meta.env.DEV) console.warn(`[i18n] Missing translation list for key: "${key}"`);
        return [];
      }

      return value;
    },
    [locale],
  );

  const value = useMemo(() => ({ t, tList, locale, setLocale }), [t, tList, locale]);

  return createElement(TranslationContext.Provider, { value }, children);
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
}
