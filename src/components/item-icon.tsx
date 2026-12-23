import Image from 'next/image';
import { twMerge } from 'tailwind-merge';

interface ItemIconProps {
  src: string | null;
  /** In pixels. */
  size?: number;
  className?: string;
}

/** Decorative: the item's name is always next to it. */
export function ItemIcon({ src, size = 24, className }: ItemIconProps) {
  const classes = twMerge(
    'inline-block shrink-0 rounded border border-border bg-background align-middle',
    className,
  );

  if (!src)
    return (
      <span
        data-slot="item-icon"
        className={classes}
        style={{ width: size, height: size }}
      />
    );
  return (
    <Image
      data-slot="item-icon"
      src={src}
      alt=""
      width={size}
      height={size}
      className={classes}
    />
  );
}
