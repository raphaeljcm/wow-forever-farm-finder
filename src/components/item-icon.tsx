import Image from 'next/image';
import { twMerge } from 'tailwind-merge';

interface ItemIconProps {
  src: string | null;
  className?: string;
}

const SIZE = 24;

/** Decorative: the item's name is always next to it. */
export function ItemIcon({ src, className }: ItemIconProps) {
  const classes = twMerge(
    'inline-block size-6 rounded border border-border bg-background align-middle',
    className,
  );

  if (!src) return <span data-slot="item-icon" className={classes} />;
  return (
    <Image
      data-slot="item-icon"
      src={src}
      alt=""
      width={SIZE}
      height={SIZE}
      className={classes}
    />
  );
}
