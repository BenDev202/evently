import { randomBytes } from "node:crypto";

/**
 * Generates a unique, unpredictable ticket reference (also usable as the opaque
 * QR verification identifier). Contains no personal information.
 */
export const generateTicketReference = (): string =>
  randomBytes(16).toString("hex");
