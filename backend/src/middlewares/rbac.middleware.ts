import type { RequestHandler } from "express";
import type { Role } from "../shared/constants/roles.js";
import { AppError } from "../utils/errors/AppError.js";
import { ERROR_CODES } from "../utils/errors/errorCodes.js";

export function requireRole(...allowedRoles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      next(new AppError(ERROR_CODES.UNAUTHORIZED));
      return;
    }

    if (!allowedRoles.includes(req.auth.role)) {
      next(new AppError(ERROR_CODES.FORBIDDEN));
      return;
    }

    next();
  };
}
