import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  int,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "./users.schema.js";

export const platformSettings = mysqlTable(
  "platform_settings",
  {
    key: varchar("key", { length: 100 }).primaryKey(),
    value: text("value"),
    updated_by: int("updated_by")
      .notNull()
      .references(() => users.id),
    updated_at: datetime("updated_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("updated_by").on(table.updated_by)],
);
