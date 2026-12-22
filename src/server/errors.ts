/** An expected failure whose message is safe to show to the learner. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (message = "ვერ მოიძებნა") => new AppError(404, "NOT_FOUND", message);
export const badRequest = (message: string) => new AppError(400, "BAD_REQUEST", message);
export const forbidden = (message = "წვდომა არ გაქვს") => new AppError(403, "FORBIDDEN", message);
export const conflict = (message: string) => new AppError(409, "CONFLICT", message);
export const locked = (message: string) => new AppError(403, "LOCKED", message);
export const planLimit = (message: string) => new AppError(402, "PLAN_LIMIT", message);
export const unavailable = (message: string) => new AppError(503, "UNAVAILABLE", message);
