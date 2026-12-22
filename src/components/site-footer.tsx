'use client';

import { useLocale } from '@/hooks/use-locale';

interface SiteFooterProps {
  region: string;
}

export function SiteFooter({ region }: SiteFooterProps) {
  const { t } = useLocale();
  return (
    <footer className="mt-4 max-w-prose text-[13px] text-muted">
      {t.footer(region)}
    </footer>
  );
}
