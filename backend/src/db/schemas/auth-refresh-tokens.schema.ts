import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  int,
  mysqlTable,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "./users.schema.js";

export const authRefreshTokens = mysqlTable(
  "auth_refresh_tokens",
  {
    id: int("id").autoincrement().primaryKey(),
    user_id: int("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token_hash: varchar("token_hash", { length: 64 }).notNull(),
    expires_at: datetime("expires_at").notNull(),
    revoked_at: datetime("revoked_at"),
    created_at: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("auth_refresh_tokens_token_hash").on(table.token_hash),
    index("auth_refresh_tokens_user_id").on(table.user_id),
  ],
);
