import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { en } from '../content/en';
import { type Content, vi } from '../content/vi';

export type Language = 'vi' | 'en';

const CONTENT: Record<Language, Content> = { vi, en };
const STORAGE_KEY = 'clinicup-language';

interface LanguageValue {
  language: Language;
  content: Content;
  setLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'vi'));
  const content = CONTENT[language];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
    document.title = content.title;
  }, [language, content]);

  return <LanguageContext.Provider value={{ language, content, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) {
    throw new Error('useLanguage needs a LanguageProvider');
  }
  return value;
}
