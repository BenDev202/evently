import { sql } from "drizzle-orm";
import {
  int,
  mysqlEnum,
  mysqlTable,
  uniqueIndex,
  varchar,
  datetime,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    full_name: varchar("full_name", { length: 100 }).notNull(),
    email: varchar("email", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    password_hash: varchar("password_hash", { length: 255 }).notNull(),
    role: mysqlEnum("role", [
      "ATTENDEE",
      "ORGANIZER",
      "CHECKIN_STAFF",
      "ADMIN",
    ]).notNull(),
    status: mysqlEnum("status", ["ACTIVE", "SUSPENDED"]).default("ACTIVE"),
    last_login_at: datetime("last_login_at"),
    created_at: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
    updated_at: datetime("updated_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("email").on(table.email)],
);
