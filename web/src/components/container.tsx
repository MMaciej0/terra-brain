import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import { Slot } from 'radix-ui';

const containerVariants = cva('mx-auto w-full', {
  variants: {
    size: {
      narrow: 'max-w-[460px] px-6 pt-5 pb-7',
      wide: 'max-w-[1040px] px-[clamp(20px,4vw,48px)] pt-[clamp(16px,3vw,40px)] pb-6',
    },
  },
  defaultVariants: {
    size: 'wide',
  },
});

function Container({
  className,
  size = 'wide',
  asChild = false,
  ...props
}: React.ComponentProps<'div'> &
  VariantProps<typeof containerVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : 'div';

  return (
    <Comp
      data-slot="container"
      data-size={size}
      className={cn(containerVariants({ size, className }))}
      {...props}
    />
  );
}

export { Container };
