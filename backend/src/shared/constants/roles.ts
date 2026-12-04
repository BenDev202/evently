/**
 * User roles defined by the EventHub brief.
 * Privileged roles (organizer, check-in staff, admin) must only be assigned
 * through an authorized process, never by the user themselves.
 */
export const ROLES = [
  "ATTENDEE",
  "ORGANIZER",
  "CHECKIN_STAFF",
  "ADMIN",
] as const;

export type Role = (typeof ROLES)[number];
