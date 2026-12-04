import { sql } from "drizzle-orm";
import {
  check,
  datetime,
  index,
  int,
  longtext,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "./users.schema.js";

export const auditLogs = mysqlTable(
  "audit_logs",
  {
    id: int("id").autoincrement().primaryKey(),
    actor_id: int("actor_id")
      .notNull()
      .references(() => users.id),
    action: varchar("action", { length: 150 }).notNull(),
    entity_type: varchar("entity_type", { length: 100 }),
    entity_id: int("entity_id"),
    old_value: longtext("old_value"),
    new_value: longtext("new_value"),
    ip_address: varchar("ip_address", { length: 45 }),
    created_at: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("actor_id").on(table.actor_id),
    check("audit_logs_old_value_json", sql`JSON_VALID(${table.old_value})`),
    check("audit_logs_new_value_json", sql`JSON_VALID(${table.new_value})`),
  ],
);
