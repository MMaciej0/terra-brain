import { useTranslation } from 'react-i18next';

export function Greeting({ name }: { name: string | null }) {
  const { t } = useTranslation('dashboard');

  return (
    <div>
      <h1 className="text-[clamp(30px,3vw,40px)] leading-tight font-bold tracking-[-0.5px]">
        {name ? t('greeting.named', { name }) : t('greeting.anonymous')}
      </h1>
      <p className="mt-1 text-muted-foreground">{t('greeting.subtitle')}</p>
    </div>
  );
}
