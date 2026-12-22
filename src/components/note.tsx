import type { ComponentProps } from 'react';
import { twMerge } from 'tailwind-merge';

export type NoteProps = ComponentProps<'p'>;

export function Note({ className, ...props }: NoteProps) {
  return (
    <p
      data-slot="note"
      className={twMerge(
        'rounded border border-l-4 border-border border-l-gold bg-card px-3.5 py-2.5',
        className,
      )}
      {...props}
    />
  );
}
