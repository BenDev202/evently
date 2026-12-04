import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  uniqueIndex,
} from "drizzle-orm/mysql-core";
import { events } from "./events.schema.js";
import { tickets } from "./tickets.schema.js";
import { users } from "./users.schema.js";

export const checkIns = mysqlTable(
  "check_ins",
  {
    id: int("id").autoincrement().primaryKey(),
    ticket_id: int("ticket_id")
      .notNull()
      .references(() => tickets.id),
    event_id: int("event_id")
      .notNull()
      .references(() => events.id),
    staff_id: int("staff_id")
      .notNull()
      .references(() => users.id),
    method: mysqlEnum("method", ["QR_SCAN", "MANUAL_ENTRY"]).notNull(),
    checked_in_at: datetime("checked_in_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("ticket_id").on(table.ticket_id),
    index("event_id").on(table.event_id),
    index("staff_id").on(table.staff_id),
  ],
);
