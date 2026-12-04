
import * as auditLogsSchema from "./audit-logs.schema.js";
import * as authRefreshTokensSchema from "./auth-refresh-tokens.schema.js";
import * as categoriesSchema from "./categories.schema.js";
import * as checkInsSchema from "./check-ins.schema.js";
import * as eventStaffAssignmentsSchema from "./event-staff-assignments.schema.js";
import * as eventsSchema from "./events.schema.js";
import * as organizerProfilesSchema from "./organizer-profiles.schema.js";
import * as platformSettingsSchema from "./platform-settings.schema.js";
import * as registrationsSchema from "./registrations.schema.js";
import * as ticketsSchema from "./tickets.schema.js";
import * as usersSchema from "./users.schema.js";
import * as verificationAttemptsSchema from "./verification-attempts.schema.js";

export const schema = {
  ...auditLogsSchema,
  ...authRefreshTokensSchema,
  ...categoriesSchema,
  ...checkInsSchema,
  ...eventStaffAssignmentsSchema,
  ...eventsSchema,
  ...organizerProfilesSchema,
  ...platformSettingsSchema,
  ...registrationsSchema,
  ...ticketsSchema,
  ...usersSchema,
  ...verificationAttemptsSchema,
};

export * from "./audit-logs.schema.js";
export * from "./auth-refresh-tokens.schema.js";
export * from "./categories.schema.js";
export * from "./check-ins.schema.js";
export * from "./event-staff-assignments.schema.js";
export * from "./events.schema.js";
export * from "./organizer-profiles.schema.js";
export * from "./platform-settings.schema.js";
export * from "./registrations.schema.js";
export * from "./tickets.schema.js";
export * from "./users.schema.js";
export * from "./verification-attempts.schema.js";
