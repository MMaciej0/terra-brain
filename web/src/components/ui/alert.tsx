import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const alertVariants = cva(
  "flex w-full items-center gap-2.5 px-3.5 py-3 text-[15px] leading-5 font-medium [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        destructive: 'rounded-md bg-destructive-muted text-destructive',
        warning: 'rounded-lg bg-warning text-warning-foreground',
      },
    },
    defaultVariants: {
      variant: 'destructive',
    },
  },
);

// A failed action interrupts the screen reader (alert); a background state change waits its turn (status).
const roles = { destructive: 'alert', warning: 'status' } as const;

function Alert({
  className,
  variant = 'destructive',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role={roles[variant ?? 'destructive']}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Alert };
