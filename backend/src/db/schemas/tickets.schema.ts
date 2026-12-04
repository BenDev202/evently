import { sql } from "drizzle-orm";
import {
  datetime,
  int,
  mysqlEnum,
  mysqlTable,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { registrations } from "./registrations.schema.js";

export const tickets = mysqlTable(
  "tickets",
  {
    id: int("id").autoincrement().primaryKey(),
    registration_id: int("registration_id")
      .notNull()
      .references(() => registrations.id),
    ticket_reference: varchar("ticket_reference", { length: 100 }).notNull(),
    verification_token: varchar("verification_token", { length: 255 }).notNull(),
    status: mysqlEnum("status", [
      "VALID",
      "USED",
      "CANCELLED",
      "INVALIDATED",
    ]).default("VALID"),
    issued_at: datetime("issued_at").default(sql`CURRENT_TIMESTAMP`),
    used_at: datetime("used_at"),
  },
  (table) => [
    uniqueIndex("registration_id").on(table.registration_id),
    uniqueIndex("ticket_reference").on(table.ticket_reference),
    uniqueIndex("verification_token").on(table.verification_token),
  ],
);
