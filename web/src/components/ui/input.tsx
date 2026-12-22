import * as React from 'react';
import { cn } from 'cn';

// 17px text: iOS Safari zooms the page into any input under 16px.
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-14 w-full min-w-0 rounded-md border border-input bg-field px-4 text-[17px] text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive-border aria-invalid:shadow-[inset_0_0_0_1px_var(--color-destructive-border)] aria-invalid:focus-visible:ring-destructive-border/25',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
