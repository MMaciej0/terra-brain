import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import enAuth from '@/locales/en/auth.json';
import enCommon from '@/locales/en/common.json';
import enDashboard from '@/locales/en/dashboard.json';
import plAuth from '@/locales/pl/auth.json';
import plCommon from '@/locales/pl/common.json';
import plDashboard from '@/locales/pl/dashboard.json';

export const languages = ['en', 'pl'] as const;
export type Language = (typeof languages)[number];

export const resources = {
  en: { common: enCommon, auth: enAuth, dashboard: enDashboard },
  // satisfies: a key missing in Polish is a type error, not an English fallback at runtime.
  pl: {
    common: plCommon satisfies typeof enCommon,
    auth: plAuth satisfies typeof enAuth,
    dashboard: plDashboard satisfies typeof enDashboard,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    // Bundled, not fetched: a few kilobytes of text, and the first render is
    // already translated, with no loading state.
    resources,
    defaultNS: 'common',
    supportedLngs: languages,
    // The browser says pl-PL or en-GB; both count as pl and en.
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: 'en',
    detection: {
      // The language picked on this device first, then the browser's.
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'terra-brain.language',
    },
    interpolation: {
      // React escapes what it renders.
      escapeValue: false,
    },
  });

// Screen readers and the browser's spell check read the page's language from <html lang>.
const setHtmlLang = (language: string | undefined) => {
  document.documentElement.lang = language ?? 'en';
};
setHtmlLang(i18n.resolvedLanguage);
i18n.on('languageChanged', () => setHtmlLang(i18n.resolvedLanguage));

export default i18n;
