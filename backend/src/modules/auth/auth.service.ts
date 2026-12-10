import { db } from "@/db/index.js";
import type { Tx } from "@/types/db.t.js";
import { AppError } from "@/utils/errors/AppError.js";
import { ERROR_CODES } from "@/utils/errors/errorCodes.js";
import type {
  AuthResponse,
  ChangePasswordInput,
  LoginInput,
  PublicUser,
  RegisterInput,
} from "./auth.types.js";
import * as repo from "./auth.repo.js";
import {
  createAuthTokens,
  hashPassword,
  hashRefreshToken,
  verifyAccessToken,
  verifyPassword,
  verifyRefreshToken,
} from "./auth.utils.js";

function toPublicUser(
  user: NonNullable<Awaited<ReturnType<typeof repo.findUserById>>>,
): PublicUser {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

async function addRefreshToken(user: PublicUser, tx: Tx) {
  const { tokens, refreshExpiresAt } = createAuthTokens(user);
  await repo.createRefreshToken(
    {
      user_id: user.id,
      token_hash: hashRefreshToken(tokens.refreshToken),
      expires_at: refreshExpiresAt,
    },
    tx,
  );
  return tokens;
}

function isDuplicateKeyError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  return (
    ("code" in error && error.code === "ER_DUP_ENTRY") ||
    ("errno" in error && error.errno === 1062)
  );
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  if (await repo.findUserByEmail(input.email)) {
    throw new AppError(ERROR_CODES.EMAIL_ALREADY_REGISTERED);
  }

  const passwordHash = await hashPassword(input.password);

  try {
    return await db.transaction(async (tx) => {
      const user = await repo.createUser(
        {
          full_name: input.name,
          email: input.email,
          password_hash: passwordHash,
          role: "ATTENDEE",
          status: "ACTIVE",
        },
        tx,
      );

      if (!user) {
        throw new AppError(ERROR_CODES.INTERNAL_SERVER_ERROR);
      }

      const publicUser = toPublicUser(user);
      const tokens = await addRefreshToken(publicUser, tx);
      return { user: publicUser, tokens };
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(ERROR_CODES.EMAIL_ALREADY_REGISTERED);
    }

    throw error;
  }
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const user = await repo.findUserByEmail(input.email);

  if (!user || !(await verifyPassword(input.password, user.password_hash))) {
    throw new AppError(ERROR_CODES.INVALID_CREDENTIALS);
  }

  if (user.status !== "ACTIVE") {
    throw new AppError(ERROR_CODES.ACCOUNT_SUSPENDED);
  }

  const publicUser = toPublicUser(user);
  const tokens = await db.transaction(async (tx) => {
    await repo.updateLastLogin(user.id, tx);
    return addRefreshToken(publicUser, tx);
  });

  return { user: publicUser, tokens };
}

export async function refresh(refreshToken: string): Promise<AuthResponse> {
  const verified = verifyRefreshToken(refreshToken);
  if (!verified) {
    throw new AppError(ERROR_CODES.INVALID_REFRESH_TOKEN);
  }

  return db.transaction(async (tx) => {
    const storedToken = await repo.findRefreshTokenForUpdate(
      hashRefreshToken(refreshToken),
      tx,
    );

    if (
      !storedToken ||
      storedToken.revoked_at !== null ||
      storedToken.expires_at <= new Date()
    ) {
      throw new AppError(ERROR_CODES.INVALID_REFRESH_TOKEN);
    }

    const user = await repo.findUserById(verified.userId, tx);
    if (!user) {
      throw new AppError(ERROR_CODES.INVALID_REFRESH_TOKEN);
    }
    if (user.status !== "ACTIVE") {
      throw new AppError(ERROR_CODES.ACCOUNT_SUSPENDED);
    }

    await repo.revokeRefreshTokenById(storedToken.id, tx);
    const publicUser = toPublicUser(user);
    const tokens = await addRefreshToken(publicUser, tx);
    return { user: publicUser, tokens };
  });
}

export async function logout(refreshToken: string): Promise<void> {
  await repo.revokeRefreshTokenByHash(hashRefreshToken(refreshToken));
}

export async function changePassword(
  userId: number,
  input: ChangePasswordInput,
): Promise<void> {
  await db.transaction(async (tx) => {
    const user = await repo.findUserByIdForUpdate(userId, tx);
    if (!user) {
      throw new AppError(ERROR_CODES.UNAUTHORIZED);
    }

    if (!(await verifyPassword(input.currentPassword, user.password_hash))) {
      throw new AppError(ERROR_CODES.INVALID_CURRENT_PASSWORD);
    }
    if (input.currentPassword === input.newPassword) {
      throw new AppError(ERROR_CODES.PASSWORD_UNCHANGED);
    }

    const passwordHash = await hashPassword(input.newPassword);
    await repo.updatePassword(userId, passwordHash, tx);
    await repo.revokeAllRefreshTokens(userId, tx);
  });
}

export async function getCurrentUser(userId: number): Promise<PublicUser> {
  const user = await repo.findUserById(userId);
  if (!user) {
    throw new AppError(ERROR_CODES.UNAUTHORIZED);
  }
  if (user.status !== "ACTIVE") {
    throw new AppError(ERROR_CODES.ACCOUNT_SUSPENDED);
  }

  return toPublicUser(user);
}

export async function authenticateAccessToken(token: string): Promise<PublicUser> {
  const claims = verifyAccessToken(token);
  if (!claims) {
    throw new AppError(ERROR_CODES.UNAUTHORIZED);
  }

  return getCurrentUser(claims.userId);
}
