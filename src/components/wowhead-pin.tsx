import { WowheadLink } from '@/components/wowhead-link';
import { useLocale } from '@/hooks/use-locale';

interface WowheadPinProps {
  itemId: number;
  itemName: string;
}

/** The map pin beside each name in the table. */
export function WowheadPin({ itemId, itemName }: WowheadPinProps) {
  const { t } = useLocale();
  return (
    <WowheadLink
      itemId={itemId}
      itemName={itemName}
      title={t.whereToGet}
      className="relative z-10 -my-1 ml-1.5 inline-flex rounded p-1 align-middle"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
      <span className="sr-only">{t.whereToGet}</span>
    </WowheadLink>
  );
}
