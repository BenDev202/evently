import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";
import { events } from "./events.schema.js";
import { tickets } from "./tickets.schema.js";
import { users } from "./users.schema.js";

export const verificationAttempts = mysqlTable(
  "verification_attempts",
  {
    id: int("id").autoincrement().primaryKey(),
    event_id: int("event_id").references(() => events.id),
    staff_id: int("staff_id")
      .notNull()
      .references(() => users.id),
    ticket_id: int("ticket_id").references(() => tickets.id),
    submitted_value: varchar("submitted_value", { length: 255 }).notNull(),
    result: mysqlEnum("result", [
      "SUCCESS",
      "ALREADY_USED",
      "CANCELLED",
      "INVALIDATED",
      "INVALID",
      "WRONG_EVENT",
      "UNAUTHORIZED",
    ]).notNull(),
    created_at: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("event_id").on(table.event_id),
    index("staff_id").on(table.staff_id),
    index("ticket_id").on(table.ticket_id),
  ],
);
