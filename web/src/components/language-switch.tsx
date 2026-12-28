import { useTranslation } from 'react-i18next';

import { languages } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function LanguageSwitch({ className }: { className?: string }) {
  const { t, i18n } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className={cn(
        'inline-flex gap-1 rounded-lg border border-border bg-card p-1',
        className,
      )}
    >
      {languages.map((language) => {
        const active = i18n.resolvedLanguage === language;
        return (
          <button
            key={language}
            type="button"
            lang={language}
            aria-pressed={active}
            onClick={() => i18n.changeLanguage(language)}
            className={cn(
              'h-11 rounded-md px-4 text-[15px] font-medium text-muted-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40',
              active && 'bg-accent font-semibold text-primary hover:bg-accent',
            )}
          >
            {t(`language.${language}`)}
          </button>
        );
      })}
    </div>
  );
}
