export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {}

export class DuplicateItemError extends DomainError {
  readonly existingItemId: string;

  constructor(message: string, existingItemId: string) {
    super(message);
    this.existingItemId = existingItemId;
  }
}
