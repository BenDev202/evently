import type { RequestHandler } from "express";
import { asyncHandler } from "@/utils/async-handler.js";
import { AppError } from "@/utils/errors/AppError.js";
import { ERROR_CODES } from "@/utils/errors/errorCodes.js";
import * as authService from "@/modules/auth/auth.service.js";

export const authenticate: RequestHandler = asyncHandler(
  async (req, _res, next) => {
    const authorization = req.get("authorization");
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED);
    }

    const user = await authService.authenticateAccessToken(match[1]);
    req.auth = user;
    next();
  },
);
