import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { z } from "zod";
import { config } from "../../config/env.js";
import { ROLES } from "../../shared/constants/roles.js";
import type { AuthTokens, PublicUser, VerifiedRefreshToken } from "./auth.types.js";

const accessClaimsSchema = z.object({
  sub: z.string().regex(/^[1-9]\d*$/),
  role: z.enum(ROLES),
  type: z.literal("access"),
});

const refreshClaimsSchema = z.object({
  sub: z.string().regex(/^[1-9]\d*$/),
  jti: z.string().min(1),
  type: z.literal("refresh"),
});

function durationInSeconds(duration: string): number {
  const match = /^([1-9]\d*)([smhd])$/.exec(duration);
  if (!match) {
    throw new Error("Invalid JWT duration configuration.");
  }

  const amount = Number(match[1]);
  const multiplier = { s: 1, m: 60, h: 3600, d: 86400 }[match[2] as "s" | "m" | "h" | "d"];
  return amount * multiplier;
}

function verifyJwt(token: string, secret: string): JwtPayload | null {
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    return typeof payload === "string" ? null : payload;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }

    throw error;
  }
}

export const hashPassword = (password: string): Promise<string> =>
  bcrypt.hash(password, 12);

export const verifyPassword = (
  password: string,
  passwordHash: string,
): Promise<boolean> => bcrypt.compare(password, passwordHash);

export const hashRefreshToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

export function createAuthTokens(user: PublicUser): {
  tokens: AuthTokens;
  refreshExpiresAt: Date;
} {
  const expiresIn = durationInSeconds(config.jwt.expiresIn);
  const refreshExpiresIn = durationInSeconds(config.jwt.refreshExpiresIn);
  const subject = String(user.id);
  const accessToken = jwt.sign(
    { role: user.role, type: "access" },
    config.jwt.secret,
    { algorithm: "HS256", subject, expiresIn },
  );
  const refreshToken = jwt.sign(
    { type: "refresh" },
    config.jwt.refreshSecret,
    {
      algorithm: "HS256",
      subject,
      jwtid: randomUUID(),
      expiresIn: refreshExpiresIn,
    },
  );
  const decodedRefresh = jwt.decode(refreshToken);

  if (!decodedRefresh || typeof decodedRefresh === "string" || !decodedRefresh.exp) {
    throw new Error("Could not determine refresh token expiration.");
  }

  return {
    tokens: {
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn,
    },
    refreshExpiresAt: new Date(decodedRefresh.exp * 1000),
  };
}

export function verifyAccessToken(
  token: string,
): { userId: number; role: (typeof ROLES)[number] } | null {
  const payload = verifyJwt(token, config.jwt.secret);
  const parsed = accessClaimsSchema.safeParse(payload);

  if (!parsed.success) {
    return null;
  }

  const userId = Number(parsed.data.sub);
  return Number.isSafeInteger(userId)
    ? { userId, role: parsed.data.role }
    : null;
}

export function verifyRefreshToken(token: string): VerifiedRefreshToken | null {
  const payload = verifyJwt(token, config.jwt.refreshSecret);
  const parsed = refreshClaimsSchema.safeParse(payload);

  if (!parsed.success) {
    return null;
  }

  const userId = Number(parsed.data.sub);
  return Number.isSafeInteger(userId) ? { userId } : null;
}
