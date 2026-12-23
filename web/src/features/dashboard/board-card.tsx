import { Cpu } from 'lucide-react';
import { cva } from 'class-variance-authority';
import type { ReportedBoardStatus } from '@terra-brain/contracts';

import { Card } from '@/components/ui/card';

const texts: Record<ReportedBoardStatus, { chip: string; detail: string }> = {
  online: {
    chip: 'Online',
    detail: 'Connected and ready for commands.',
  },
  offline: {
    chip: 'Offline',
    detail: 'Can’t reach the board. Check its power and Wi-Fi.',
  },
  unknown: {
    chip: 'Unknown',
    detail: 'Waiting for the board to report in.',
  },
};

const iconBoxVariants = cva(
  'flex size-13 shrink-0 items-center justify-center rounded-lg [&_svg]:size-6.5',
  {
    variants: {
      status: {
        online: 'bg-success text-success-foreground',
        offline: 'bg-warning text-warning-foreground',
        unknown: 'bg-muted text-muted-foreground',
      },
    },
  },
);

const chipVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm leading-4 font-semibold',
  {
    variants: {
      status: {
        online: 'bg-success text-success-foreground',
        offline: 'bg-warning text-warning-foreground',
        unknown: 'bg-muted text-muted-foreground',
      },
    },
  },
);

export function BoardCard({ status }: { status: ReportedBoardStatus }) {
  return (
    <Card className="flex-[1_1_260px] gap-3 p-4.5">
      <div className="flex items-center gap-3">
        <div className={iconBoxVariants({ status })}>
          <Cpu />
        </div>
        <div className="min-w-0">
          <div className="text-sm text-muted-foreground">Board</div>
          <span className={chipVariants({ status })}>
            <span aria-hidden className="size-2 rounded-full bg-current" />
            {texts[status].chip}
          </span>
        </div>
      </div>
      <p className="text-[15px] leading-[21px] text-muted-foreground">
        {texts[status].detail}
      </p>
    </Card>
  );
}
