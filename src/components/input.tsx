import type { ComponentProps } from 'react';
import { twMerge } from 'tailwind-merge';

export type InputProps = ComponentProps<'input'>;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      data-slot="input"
      className={twMerge(
        'rounded-md border border-border bg-card px-3 py-1.5 placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent',
        className,
      )}
      {...props}
    />
  );
}
