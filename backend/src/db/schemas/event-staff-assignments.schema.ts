import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  int,
  mysqlTable,
  uniqueIndex,
} from "drizzle-orm/mysql-core";
import { events } from "./events.schema.js";
import { users } from "./users.schema.js";

export const eventStaffAssignments = mysqlTable(
  "event_staff_assignments",
  {
    id: int("id").autoincrement().primaryKey(),
    event_id: int("event_id")
      .notNull()
      .references(() => events.id),
    staff_id: int("staff_id")
      .notNull()
      .references(() => users.id),
    assigned_by: int("assigned_by")
      .notNull()
      .references(() => users.id),
    assigned_at: datetime("assigned_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("event_id").on(table.event_id, table.staff_id),
    index("staff_id").on(table.staff_id),
    index("assigned_by").on(table.assigned_by),
  ],
);
