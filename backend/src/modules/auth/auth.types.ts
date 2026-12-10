import { z } from "zod";
import { ROLES, type Role } from "../../shared/constants/roles.js";

const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .max(128, "Password must be no more than 128 characters")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password must be no more than 72 UTF-8 bytes",
  );
const existingPasswordSchema = z
  .string()
  .min(1)
  .max(128)
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password must be no more than 72 UTF-8 bytes",
  );

export const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(100).transform((email) => email.toLowerCase()),
    password: passwordSchema,
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(100).transform((email) => email.toLowerCase()),
    password: existingPasswordSchema,
  })
  .strict();

export const refreshTokenSchema = z
  .object({ refreshToken: z.string().min(1).max(4096) })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: existingPasswordSchema,
    newPassword: passwordSchema,
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export interface PublicUser {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  status: "ACTIVE" | "SUSPENDED" | null;
}

export type AuthenticatedUser = PublicUser;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: number;
}

export interface AuthResponse {
  user: PublicUser;
  tokens: AuthTokens;
}

export interface VerifiedRefreshToken {
  userId: number;
}

export { ROLES };
