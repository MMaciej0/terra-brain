import 'i18next';

import type { resources } from '@/lib/i18n';

// Makes t() check its keys against the English files: a typo is a type error.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['en'];
  }
}
