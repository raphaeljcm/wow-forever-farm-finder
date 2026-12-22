import type { ComponentProps } from 'react';
import { twMerge } from 'tailwind-merge';
import { tv, type VariantProps } from 'tailwind-variants';

export const buttonVariants = tv({
  base: 'rounded-md border px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
  variants: {
    active: {
      true: 'border-accent bg-accent font-semibold text-background',
      false: 'border-border bg-card hover:border-muted',
    },
  },
  defaultVariants: { active: false },
});

export interface ButtonProps
  extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {}

export function Button({ active, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      data-slot="button"
      className={twMerge(buttonVariants({ active }), className)}
      {...props}
    />
  );
}
