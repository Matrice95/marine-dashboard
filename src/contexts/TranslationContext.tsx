'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Import translation files
import frTranslations from '../locales/fr.json';
import enTranslations from '../locales/en.json';

// Types
export type Language = 'fr' | 'en';

interface TranslationContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

// Create context
const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

// Translation data
const translations = {
  fr: frTranslations,
  en: enTranslations,
};

// Helper function to get nested object value by dot notation
const getNestedValue = (obj: Record<string, unknown>, path: string): string => {
  return path.split('.').reduce((current: unknown, key: string) => {
    if (current && typeof current === 'object' && current !== null && key in current) {
      return (current as Record<string, unknown>)[key];
    }
    return path;
  }, obj) as string;
};

// Provider component
interface TranslationProviderProps {
  children: ReactNode;
}

export const TranslationProvider: React.FC<TranslationProviderProps> = ({ children }) => {
  // État d'hydratation pour éviter les erreurs SSR/Client
  const [isHydrated, setIsHydrated] = useState(false);
  
  // Get initial language from localStorage or default to French
  const [language, setLanguage] = useState<Language>('fr');

  // Effet pour l'hydratation côté client
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLanguage = localStorage.getItem('marine-dashboard-language') as Language;
      if (savedLanguage && (savedLanguage === 'fr' || savedLanguage === 'en')) {
        setLanguage(savedLanguage);
      }
    }
    setIsHydrated(true);
  }, []);

  // Save language to localStorage when it changes
  useEffect(() => {
    if (typeof window !== 'undefined' && isHydrated) {
      localStorage.setItem('marine-dashboard-language', language);
    }
  }, [language, isHydrated]);

  // Translation function
  const t = (key: string): string => {
    const translation = getNestedValue(translations[language], key);
    if (translation === key) {
      // Fallback to English if French translation not found
      if (language === 'fr') {
        const englishTranslation = getNestedValue(translations.en, key);
        if (englishTranslation !== key) {
          return englishTranslation;
        }
      }
      console.warn(`Translation missing for key: ${key}`);
    }
    return translation;
  };

  const value = {
    language,
    setLanguage,
    t,
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};

// Custom hook to use translation
export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};

// Language names for display
export const languageNames: Record<Language, string> = {
  fr: 'Français',
  en: 'English',
};