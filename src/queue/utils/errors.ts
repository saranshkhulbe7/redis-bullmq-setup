export class PayloadValidationError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "PayloadValidationError";
  }
}
