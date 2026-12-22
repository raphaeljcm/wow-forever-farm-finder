'use client';

import { useEffect } from 'react';

import { Button } from '@/components/button';
import { useLocale } from '@/hooks/use-locale';
import type { Locale } from '@/lib/types';

const options: { locale: Locale; label: string; name: string; tag: string }[] =
  [
    { locale: 'en', label: 'EN', name: 'English', tag: 'en' },
    { locale: 'pt', label: 'PT', name: 'Português (Brasil)', tag: 'pt-BR' },
  ];

export function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();

  useEffect(() => {
    document.documentElement.lang = t.tag;
  }, [t.tag]);

  return (
    <div
      data-slot="language-toggle"
      role="group"
      aria-label={t.language}
      className="flex"
    >
      {options.map(option => (
        <Button
          key={option.locale}
          lang={option.tag}
          title={option.name}
          aria-label={option.name}
          active={locale === option.locale}
          aria-pressed={locale === option.locale}
          className="rounded-none px-2.5 first:rounded-l-md last:rounded-r-md focus-visible:z-10"
          onClick={() => setLocale(option.locale)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
