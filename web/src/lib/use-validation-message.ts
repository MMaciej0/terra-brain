import { isValidationMessage } from '@terra-brain/contracts';
import { useTranslation } from 'react-i18next';

/** Turns a schema's message key into text in the current language. */
export function useValidationMessage() {
  const { t } = useTranslation();

  // A message that isn't one of our keys is zod's own English: a generic text instead.
  return (message: string | undefined) =>
    t(`validation.${isValidationMessage(message) ? message : 'invalid'}`);
}
