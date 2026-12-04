import { boolean, int, mysqlTable, text, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const categories = mysqlTable(
  "categories",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull(),
    description: text("description"),
    is_active: boolean("is_active").default(true),
  },
  (table) => [
    uniqueIndex("name").on(table.name),
    uniqueIndex("slug").on(table.slug),
  ],
);
