/** A broken business rule. `code` is a stable name that clients (the page, the CLI) can rely on and translate. */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
