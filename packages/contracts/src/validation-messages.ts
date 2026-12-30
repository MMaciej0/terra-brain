/**
 * Messages our schemas put on a failed field. They are keys, not text: the web
 * page translates them, so the contracts stay free of any language.
 */
export const validationMessages = [
  'invalid_email',
  'password_required',
  'invalid_time',
  'invalid_time_zone',
  'times_must_differ',
] as const;

export type ValidationMessage = (typeof validationMessages)[number];

export const isValidationMessage = (
  message: string | undefined,
): message is ValidationMessage =>
  validationMessages.includes(message as ValidationMessage);
