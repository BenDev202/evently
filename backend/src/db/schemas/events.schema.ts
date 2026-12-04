import { sql } from "drizzle-orm";
import {
  date,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  time,
  varchar,
} from "drizzle-orm/mysql-core";
import { categories } from "./categories.schema.js";
import { organizerProfiles } from "./organizer-profiles.schema.js";

export const events = mysqlTable(
  "events",
  {
    id: int("id").autoincrement().primaryKey(),
    organizer_id: int("organizer_id")
      .notNull()
      .references(() => organizerProfiles.id),
    category_id: int("category_id")
      .notNull()
      .references(() => categories.id),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    banner_url: varchar("banner_url", { length: 255 }),
    event_date: date("event_date", { mode: "string" }).notNull(),
    start_time: time("start_time").notNull(),
    end_time: time("end_time").notNull(),
    venue: varchar("venue", { length: 150 }).notNull(),
    location: varchar("location", { length: 150 }).notNull(),
    capacity: int("capacity", { unsigned: true }).notNull(),
    registered_count: int("registered_count", { unsigned: true }).default(0),
    registration_opens_at: datetime("registration_opens_at").notNull(),
    registration_closes_at: datetime("registration_closes_at").notNull(),
    status: mysqlEnum("status", [
      "DRAFT",
      "PUBLISHED",
      "CANCELLED",
      "COMPLETED",
    ]).default("DRAFT"),
    published_at: datetime("published_at"),
    cancelled_at: datetime("cancelled_at"),
    cancellation_reason: text("cancellation_reason"),
    created_at: datetime("created_at").default(sql`CURRENT_TIMESTAMP`),
    updated_at: datetime("updated_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("organizer_id").on(table.organizer_id),
    index("category_id").on(table.category_id),
  ],
);
