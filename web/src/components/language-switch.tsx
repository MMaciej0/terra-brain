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
        'inline-flex items-center gap-0.5 rounded-full bg-secondary p-1',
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
            // Shows "EN"/"PL"; the full name is what a screen reader says.
            aria-label={t(`language.${language}`)}
            aria-pressed={active}
            onClick={() => i18n.changeLanguage(language)}
            className={cn(
              'h-8 min-w-10 rounded-full px-2.5 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40',
              active && 'bg-card text-primary shadow-sm hover:text-primary',
            )}
          >
            {language}
          </button>
        );
      })}
    </div>
  );
}
