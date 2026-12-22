import * as React from 'react';
import { cn } from 'cn';

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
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
