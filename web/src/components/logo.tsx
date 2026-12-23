import * as React from 'react';
import { cn } from 'cn';

// The same leaf mark as public/favicon.svg: keep the two in step.
function Logo({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('size-14', className)}
      {...props}
    >
      <rect width="24" height="24" rx="7" className="fill-primary" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(3 3) scale(.75)"
        className="text-primary-foreground"
      >
        <path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z" />
        <path d="M5 19l7-7" />
      </g>
    </svg>
  );
}

export { Logo };
