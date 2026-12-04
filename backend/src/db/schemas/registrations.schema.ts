import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { events } from "./events.schema.js";
import { users } from "./users.schema.js";

export const registrations = mysqlTable(
  "registrations",
  {
    id: int("id").autoincrement().primaryKey(),
    registration_reference: varchar("registration_reference", {
      length: 100,
    }).notNull(),
    event_id: int("event_id")
      .notNull()
      .references(() => events.id),
    attendee_id: int("attendee_id")
      .notNull()
      .references(() => users.id),
    status: mysqlEnum("status", [
      "CONFIRMED",
      "CANCELLED",
      "CHECKED_IN",
    ]).default("CONFIRMED"),
    registered_at: datetime("registered_at").default(sql`CURRENT_TIMESTAMP`),
    cancelled_at: datetime("cancelled_at"),
    active_key: int("active_key").generatedAlwaysAs(
      () => sql`IF(\`status\` = 'CANCELLED', NULL, \`attendee_id\`)`,
      { mode: "stored" },
    ),
  },
  (table) => [
    uniqueIndex("registration_reference").on(table.registration_reference),
    uniqueIndex("event_id").on(table.event_id, table.active_key),
    index("attendee_id").on(table.attendee_id),
  ],
);
