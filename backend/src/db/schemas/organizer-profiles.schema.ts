import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "./users.schema.js";

export const organizerProfiles = mysqlTable(
  "organizer_profiles",
  {
    id: int("id").autoincrement().primaryKey(),
    user_id: int("user_id")
      .notNull()
      .references(() => users.id),
    organization_name: varchar("organization_name", { length: 150 }).notNull(),
    contact_email: varchar("contact_email", { length: 100 }),
    contact_phone: varchar("contact_phone", { length: 20 }),
    description: text("description"),
    location: varchar("location", { length: 150 }),
    logo_url: varchar("logo_url", { length: 255 }),
    status: mysqlEnum("status", [
      "PENDING",
      "APPROVED",
      "REJECTED",
      "SUSPENDED",
    ]).default("PENDING"),
    reviewed_by: int("reviewed_by").references(() => users.id),
    reviewed_at: datetime("reviewed_at"),
    rejection_reason: text("rejection_reason"),
    created_at: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
    updated_at: datetime("updated_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("user_id").on(table.user_id),
    index("reviewed_by").on(table.reviewed_by),
  ],
);
