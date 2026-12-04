// EventHub database schema (Drizzle ORM, MySQL).
//
// One file per table group, named `<name>.schema.ts` (drizzle.config.ts picks up
// src/db/schemas/*.schema.ts). Define tables with `mysqlTable` from
// "drizzle-orm/mysql-core".
//
// Suggested tables (from the project brief):
//   user.schema.ts          users (role, status, password hash)
//   organizer.schema.ts     organizer profiles (name, contact, description, location, logo, status)
//   category.schema.ts      event categories
//   event.schema.ts         events (capacity, registration window, status, banner)
//   staff.schema.ts         check-in staff assigned to events
//   registration.schema.ts  registrations (unique active registration per user + event)
//   ticket.schema.ts        tickets (unique unpredictable reference, status)
//   checkin.schema.ts       check-in records
//   audit.schema.ts         audit logs for important admin actions
//
// Reminders:
//   - Use SHARED constants from src/shared/constants for roles and statuses.
//   - MySQL has no `.returning()`: use `.$returningId()` on inserts or re-select the row.
//   - Capacity and check-in must be enforced inside transactions (see README).

// import * as userSchema from "./user.schema.js";

export const schema = {
  // ...userSchema,
};

// export * from "./user.schema.js";
