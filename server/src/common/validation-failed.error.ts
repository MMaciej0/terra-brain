import { DomainError } from './domain-error.js';

/** The part of a Standard Schema issue we use, so we don't depend on its package. */
interface SchemaIssue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export class ValidationFailedError extends DomainError {
  readonly code = 'validation_failed';
  override readonly details: { issues: ValidationIssue[] };

  constructor(issues: ValidationIssue[]) {
    super(
      issues
        .map(({ path, message }) => (path ? `${path}: ${message}` : message))
        .join('; '),
    );
    this.details = { issues };
  }

  static fromSchemaIssues(issues: readonly SchemaIssue[]) {
    return new ValidationFailedError(
      issues.map((issue) => ({
        path: (issue.path ?? [])
          .map((segment) =>
            String(typeof segment === 'object' ? segment.key : segment),
          )
          .join('.'),
        message: issue.message,
      })),
    );
  }
}
