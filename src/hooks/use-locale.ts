import { useSyncExternalStore } from 'react';

import { en, type Messages } from '@/lib/messages/en';
import { pt } from '@/lib/messages/pt';
import type { Locale } from '@/lib/types';

const STORAGE_KEY = 'forever-farm:locale';
const messages: Record<Locale, Messages> = { en, pt };

let current: Locale | undefined;
const listeners = new Set<() => void>();

const isLocale = (value: string | null): value is Locale =>
  value === 'en' || value === 'pt';

/** The saved choice, or the browser's language on a first visit. */
function getLocale(): Locale {
  if (current) return current;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked.
  }
  const detected = navigator.language.startsWith('pt') ? 'pt' : 'en';
  current = isLocale(saved) ? saved : detected;
  return current;
}

function setLocale(locale: Locale) {
  current = locale;
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // The choice still works for this visit.
  }
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLocale() {
  const locale = useSyncExternalStore(subscribe, getLocale, (): Locale => 'en');
  return { locale, setLocale, t: messages[locale] };
}
