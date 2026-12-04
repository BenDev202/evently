/**
 * Status values from the EventHub brief.
 * Reuse these arrays in Drizzle `mysqlEnum` columns and Zod `z.enum` schemas.
 */
export const EVENT_STATUSES = ["draft", "published", "cancelled", "completed"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const REGISTRATION_STATUSES = ["confirmed", "cancelled", "checked_in"] as const;
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export const TICKET_STATUSES = ["valid", "used", "cancelled", "invalidated"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

// Organizer account lifecycle: admin approves/rejects, then activates/suspends.
export const ORGANIZER_STATUSES = ["pending", "active", "rejected", "suspended"] as const;
export type OrganizerStatus = (typeof ORGANIZER_STATUSES)[number];
