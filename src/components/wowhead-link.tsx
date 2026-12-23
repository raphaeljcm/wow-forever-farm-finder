import type { ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

import { useLocale } from '@/hooks/use-locale';

interface WowheadLinkProps {
  itemId: number;
  itemName: string;
  title?: string;
  className?: string;
  children: ReactNode;
}

const sites = {
  en: 'https://www.wowhead.com/forever',
  pt: 'https://www.wowhead.com/forever/pt',
};

export function WowheadLink({
  itemId,
  itemName,
  title,
  className,
  children,
}: WowheadLinkProps) {
  const { locale, t } = useLocale();
  return (
    <a
      data-slot="wowhead-link"
      href={`${sites[locale]}/item=${itemId}`}
      target="_blank"
      rel="noreferrer"
      title={title}
      className={twMerge(
        'text-muted underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-accent',
        className,
      )}
    >
      {children}
      <span className="sr-only">
        {' '}
        {itemName} ({t.opensInNewTab})
      </span>
    </a>
  );
}
