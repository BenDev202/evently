import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "@/utils/async-handler.js";
import { ApiResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/errors/AppError.js";
import { ERROR_CODES } from "@/utils/errors/errorCodes.js";
import { getFirstZodErrorMessage } from "@/utils/errors/error-helpers.js";
import * as service from "./auth.service.js";
import {
  changePasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from "./auth.types.js";

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new AppError(
      ERROR_CODES.VALIDATION_FAILED,
      getFirstZodErrorMessage(parsed.error),
      parsed.error.issues,
    );
  }
  return parsed.data;
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await service.register(parseBody(registerSchema, req.body));
  return ApiResponse.created(res, result, "Account registered successfully.");
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await service.login(parseBody(loginSchema, req.body));
  return ApiResponse.ok(res, result, "Login successful.");
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = parseBody(refreshTokenSchema, req.body);
  const result = await service.refresh(refreshToken);
  return ApiResponse.ok(res, result, "Tokens refreshed successfully.");
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = parseBody(refreshTokenSchema, req.body);
  await service.logout(refreshToken);
  return ApiResponse.noContent(res);
});

export const changePassword = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.auth) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED);
    }
    const input = parseBody(changePasswordSchema, req.body);
    await service.changePassword(req.auth.id, input);
    return ApiResponse.noContent(res);
  },
);

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.auth) {
    throw new AppError(ERROR_CODES.UNAUTHORIZED);
  }
  return ApiResponse.ok(res, req.auth);
});
