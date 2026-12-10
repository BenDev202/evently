import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db/index.js";
import { authRefreshTokens, users } from "@/db/schemas/index.js";
import type { Tx } from "@/types/db.t.js";

type DbInstance = typeof db | Tx;

export const findUserByEmail = async (email: string, tx?: DbInstance) => {
  const dbInstance = tx ?? db;
  const [user] = await dbInstance
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  return user ?? null;
};

export const findUserById = async (id: number, tx?: DbInstance) => {
  const dbInstance = tx ?? db;
  const [user] = await dbInstance
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return user ?? null;
};

export const findUserByIdForUpdate = async (id: number, tx: Tx) => {
  const [user] = await tx
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1)
    .for("update");
  return user ?? null;
};

export const createUser = async (
  data: {
    full_name: string;
    email: string;
    password_hash: string;
    role: "ATTENDEE";
    status: "ACTIVE";
  },
  tx?: DbInstance,
) => {
  const dbInstance = tx ?? db;
  const [created] = await dbInstance
    .insert(users)
    .values(data)
    .$returningId();
  return findUserById(created.id, dbInstance);
};

export const updateLastLogin = async (id: number, tx?: DbInstance) => {
  const dbInstance = tx ?? db;
  await dbInstance
    .update(users)
    .set({ last_login_at: new Date() })
    .where(eq(users.id, id));
};

export const updatePassword = async (
  id: number,
  passwordHash: string,
  tx: Tx,
) => {
  await tx
    .update(users)
    .set({ password_hash: passwordHash, updated_at: new Date() })
    .where(eq(users.id, id));
};

export const createRefreshToken = async (
  data: { user_id: number; token_hash: string; expires_at: Date },
  tx?: DbInstance,
) => {
  const dbInstance = tx ?? db;
  await dbInstance.insert(authRefreshTokens).values(data);
};

export const findRefreshTokenForUpdate = async (
  tokenHash: string,
  tx: Tx,
) => {
  const [token] = await tx
    .select()
    .from(authRefreshTokens)
    .where(eq(authRefreshTokens.token_hash, tokenHash))
    .limit(1)
    .for("update");
  return token ?? null;
};

export const revokeRefreshTokenById = async (id: number, tx: Tx) => {
  await tx
    .update(authRefreshTokens)
    .set({ revoked_at: new Date() })
    .where(
      and(
        eq(authRefreshTokens.id, id),
        isNull(authRefreshTokens.revoked_at),
      ),
    );
};

export const revokeRefreshTokenByHash = async (tokenHash: string) => {
  await db
    .update(authRefreshTokens)
    .set({ revoked_at: new Date() })
    .where(
      and(
        eq(authRefreshTokens.token_hash, tokenHash),
        isNull(authRefreshTokens.revoked_at),
      ),
    );
};

export const revokeAllRefreshTokens = async (userId: number, tx: Tx) => {
  await tx
    .update(authRefreshTokens)
    .set({ revoked_at: new Date() })
    .where(
      and(
        eq(authRefreshTokens.user_id, userId),
        isNull(authRefreshTokens.revoked_at),
      ),
    );
};
