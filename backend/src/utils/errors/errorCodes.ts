/**
 * Application Error Codes
 * 
 * @module ErrorCodes
 * @description Central repository for all application error codes with documentation
 */

/**
 * Error definition structure
 */
interface ErrorDefinition {
    code: string;
    message: string;
    httpStatus: number;
}

/**
 * Authentication & Authorization Errors (401, 403)
 */
export const AUTH_ERRORS = {
    UNAUTHORIZED: {
        code: 'UNAUTHORIZED',
        message: 'Access denied. Unauthorized.',
        httpStatus: 401,
    },
    INVALID_CREDENTIALS: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
        httpStatus: 401,
    },
    FORBIDDEN: {
        code: 'FORBIDDEN',
        message: 'You do not have permission to perform this action.',
        httpStatus: 403,
    },
    ACCOUNT_SUSPENDED: {
        code: 'ACCOUNT_SUSPENDED',
        message: 'This account is suspended.',
        httpStatus: 403,
    },
    INVALID_REFRESH_TOKEN: {
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Refresh token is invalid or expired.',
        httpStatus: 401,
    },
    INVALID_CURRENT_PASSWORD: {
        code: 'INVALID_CURRENT_PASSWORD',
        message: 'Current password is incorrect.',
        httpStatus: 401,
    },
} as const satisfies Record<string, ErrorDefinition>;

/**
 * Validation Errors (400, 404, 409, 422)
 */
export const VALIDATION_ERRORS = {
    BAD_REQUEST: {
        code: 'BAD_REQUEST',
        message: 'Bad request. Invalid or malformed input.',
        httpStatus: 400,
    },
    MISSING_FIELD: {
        code: 'MISSING_FIELD',
        message: 'A required field is missing.',
        httpStatus: 400,
    },
    VALIDATION_FAILED: {
        code: 'VALIDATION_FAILED',
        message: 'Validation failed. Check the submitted data.',
        httpStatus: 422,
    },
    NOT_FOUND: {
        code: 'NOT_FOUND',
        message: 'The requested resource was not found.',
        httpStatus: 404,
    },
    CONFLICT: {
        code: 'CONFLICT',
        message: 'The request conflicts with the current state of the resource.',
        httpStatus: 409,
    },
    EMAIL_ALREADY_REGISTERED: {
        code: 'EMAIL_ALREADY_REGISTERED',
        message: 'An account with this email already exists.',
        httpStatus: 409,
    },
    PASSWORD_UNCHANGED: {
        code: 'PASSWORD_UNCHANGED',
        message: 'The new password must be different from the current password.',
        httpStatus: 400,
    },
    RATE_LIMIT_EXCEEDED: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many login attempts. Please try again later.',
        httpStatus: 429,
    },
} as const satisfies Record<string, ErrorDefinition>;

/**
 * EventHub Business Rule Errors (registration, tickets, check-in)
 */
export const EVENTHUB_ERRORS = {
    EVENT_NOT_PUBLISHED: {
        code: 'EVENT_NOT_PUBLISHED',
        message: 'This event is not published.',
        httpStatus: 400,
    },
    EVENT_NOT_AVAILABLE: {
        code: 'EVENT_NOT_AVAILABLE',
        message: 'This event is cancelled or already completed.',
        httpStatus: 400,
    },
    REGISTRATION_CLOSED: {
        code: 'REGISTRATION_CLOSED',
        message: 'Registration for this event is not open.',
        httpStatus: 400,
    },
    EVENT_FULL: {
        code: 'EVENT_FULL',
        message: 'This event has reached its maximum capacity.',
        httpStatus: 409,
    },
    DUPLICATE_REGISTRATION: {
        code: 'DUPLICATE_REGISTRATION',
        message: 'You already have an active registration for this event.',
        httpStatus: 409,
    },
    TICKET_NOT_FOUND: {
        code: 'TICKET_NOT_FOUND',
        message: 'Invalid ticket reference.',
        httpStatus: 404,
    },
    TICKET_ALREADY_USED: {
        code: 'TICKET_ALREADY_USED',
        message: 'This ticket has already been used.',
        httpStatus: 409,
    },
    TICKET_CANCELLED: {
        code: 'TICKET_CANCELLED',
        message: 'This ticket is cancelled or invalidated.',
        httpStatus: 409,
    },
    TICKET_WRONG_EVENT: {
        code: 'TICKET_WRONG_EVENT',
        message: 'This ticket belongs to a different event.',
        httpStatus: 400,
    },
    EVENT_NOT_ASSIGNED: {
        code: 'EVENT_NOT_ASSIGNED',
        message: 'You are not assigned to manage this event.',
        httpStatus: 403,
    },
} as const satisfies Record<string, ErrorDefinition>;

/**
 * Server Errors (500, 503)
 */
export const SERVER_ERRORS = {
    INTERNAL_SERVER_ERROR: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error.',
        httpStatus: 500,
    },
    DATABASE_ERROR: {
        code: 'DATABASE_ERROR',
        message: 'Database operation failed.',
        httpStatus: 500,
    },
    DATABASE_URL_MISSING: {
        code: 'DATABASE_URL_MISSING',
        message: 'The DATABASE_URL environment variable is not defined.',
        httpStatus: 500,
    },
    SERVER_PORT_MISSING: {
        code: 'SERVER_PORT_MISSING',
        message: 'Server port is not configured.',
        httpStatus: 500,
    },
    INVALID_ENV_VARIABLE: {
        code: 'INVALID_ENV_VARIABLE',
        message: 'An environment variable has an invalid format or value.',
        httpStatus: 500,
    },
} as const satisfies Record<string, ErrorDefinition>;

/**
 * Combined error codes object
 */
export const ERROR_CODES = {
    ...AUTH_ERRORS,
    ...VALIDATION_ERRORS,
    ...EVENTHUB_ERRORS,
    ...SERVER_ERRORS,
} as const;

/**
 * Type for error code keys
 */
export type ErrorCodeKey = keyof typeof ERROR_CODES;

/**
 * Type for error definitions
 */
export type ErrorDefinitionType = typeof ERROR_CODES[ErrorCodeKey];