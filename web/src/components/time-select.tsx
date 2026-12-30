import { useTranslation } from 'react-i18next';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const pad = (n: number) => String(n).padStart(2, '0');

const hours = Array.from({ length: 24 }, (_, i) => pad(i));
const minutes = Array.from({ length: 12 }, (_, i) => pad(i * 5));

type TimeSelectProps = {
  /** Goes on the hour select, so a <label htmlFor> points at it. */
  id: string;
  /** The visible label text, like 'Turn off at'. Screen readers hear "Turn off at, hour". */
  label: string;
  /** 24-hour 'HH:MM', like '23:30'. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
};

export function TimeSelect({
  id,
  label,
  value,
  onChange,
  disabled,
  invalid,
  describedBy,
}: TimeSelectProps) {
  const { t } = useTranslation();
  const [hour = '00', minute = '00'] = value.split(':');
  // A time saved some other way (e.g. 07:03 through the API) still shows as it is.
  const minuteOptions = minutes.includes(minute)
    ? minutes
    : [...minutes, minute].sort();

  const trigger = {
    disabled,
    'aria-invalid': invalid || undefined,
    'aria-describedby': describedBy,
    className: 'flex-1',
  };

  return (
    <div className="flex items-center gap-1">
      <Select
        value={hour}
        onValueChange={(h) => onChange(`${h}:${minute}`)}
        disabled={disabled}
      >
        <SelectTrigger
          {...trigger}
          id={id}
          aria-label={t('time.hour', { label })}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {hours.map((h) => (
            <SelectItem key={h} value={h}>
              {h}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span aria-hidden="true" className="text-xl font-bold text-foreground">
        :
      </span>
      <Select
        value={minute}
        onValueChange={(m) => onChange(`${hour}:${m}`)}
        disabled={disabled}
      >
        <SelectTrigger {...trigger} aria-label={t('time.minute', { label })}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {minuteOptions.map((m) => (
            <SelectItem key={m} value={m}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
