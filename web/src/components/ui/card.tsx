import * as React from 'react';
import { cn } from 'cn';
import { Slot } from 'radix-ui';

function Card({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<'div'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'div';

  return (
    <Comp
      data-slot="card"
      className={cn(
        'flex flex-col gap-4 rounded-2xl bg-card p-5 text-card-foreground shadow-card',
        className,
      )}
      {...props}
    />
  );
}

export { Card };
