import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate } from "@/middlewares/auth.middleware.js";
import { AppError } from "@/utils/errors/AppError.js";
import { ERROR_CODES } from "@/utils/errors/errorCodes.js";
import * as controller from "./auth.controller.js";

const router = Router();

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(ERROR_CODES.RATE_LIMIT_EXCEEDED));
  },
});

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register an attendee account
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, maxLength: 100 }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 12, maxLength: 128 }
 *     responses:
 *       201:
 *         description: Account and token pair created.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccessResponse'
 *             examples:
 *               registered:
 *                 summary: Attendee registered
 *                 value:
 *                   success: true
 *                   data:
 *                     user:
 *                       id: 42
 *                       fullName: Avery Example
 *                       email: avery@example.com
 *                       role: ATTENDEE
 *                       status: ACTIVE
 *                     tokens:
 *                       accessToken: eyJhbGciOiJIUzI1NiJ9.access-token
 *                       refreshToken: eyJhbGciOiJIUzI1NiJ9.refresh-token
 *                       tokenType: Bearer
 *                       expiresIn: 900
 *                   message: Account registered successfully.
 *                   meta:
 *                     timestamp: '2026-12-04T13:00:00.000Z'
 *       409:
 *         description: An account with this email already exists.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: EMAIL_ALREADY_REGISTERED
 *                 message: An account with this email already exists.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post("/register", controller.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Authenticate with email and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Authenticated user and access/refresh token pair.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccessResponse'
 *             example:
 *               success: true
 *               data:
 *                 user:
 *                   id: 42
 *                   fullName: Avery Example
 *                   email: avery@example.com
 *                   role: ATTENDEE
 *                   status: ACTIVE
 *                 tokens:
 *                   accessToken: eyJhbGciOiJIUzI1NiJ9.access-token
 *                   refreshToken: eyJhbGciOiJIUzI1NiJ9.refresh-token
 *                   tokenType: Bearer
 *                   expiresIn: 900
 *               message: Login successful.
 *               meta:
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       401:
 *         description: Email/password pair is invalid.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: INVALID_CREDENTIALS
 *                 message: Invalid email or password.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       403:
 *         description: The account is suspended.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: ACCOUNT_SUSPENDED
 *                 message: This account is suspended.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         description: More than 10 login attempts were made within 15 minutes.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: RATE_LIMIT_EXCEEDED
 *                 message: Too many login attempts. Please try again later.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post("/login", loginRateLimit, controller.login);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Rotate an access/refresh token pair
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: The old refresh token is revoked and a new pair is issued.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccessResponse'
 *             example:
 *               success: true
 *               data:
 *                 user:
 *                   id: 42
 *                   fullName: Avery Example
 *                   email: avery@example.com
 *                   role: ATTENDEE
 *                   status: ACTIVE
 *                 tokens:
 *                   accessToken: eyJhbGciOiJIUzI1NiJ9.new-access-token
 *                   refreshToken: eyJhbGciOiJIUzI1NiJ9.new-refresh-token
 *                   tokenType: Bearer
 *                   expiresIn: 900
 *               message: Tokens refreshed successfully.
 *               meta:
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       401:
 *         description: The refresh token is invalid, expired, or already revoked.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: INVALID_REFRESH_TOKEN
 *                 message: Refresh token is invalid or expired.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       403:
 *         description: The account is suspended.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: ACCOUNT_SUSPENDED
 *                 message: This account is suspended.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post("/refresh", controller.refresh);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Revoke a refresh token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       204:
 *         description: Refresh token revoked. The response has no body.
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post("/logout", controller.logout);

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     summary: Change the authenticated user's password
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string, minLength: 12, maxLength: 128 }
 *     responses:
 *       204:
 *         description: Password changed and all refresh tokens revoked.
 *       400:
 *         description: New password is the same as the current password.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: PASSWORD_UNCHANGED
 *                 message: The new password must be different from the current password.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       401:
 *         description: Missing/invalid access token or incorrect current password.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             examples:
 *               unauthorized:
 *                 summary: Access token missing or invalid
 *                 value:
 *                   success: false
 *                   error:
 *                     code: UNAUTHORIZED
 *                     message: Access denied. Unauthorized.
 *                     timestamp: '2026-12-04T13:00:00.000Z'
 *               wrongPassword:
 *                 summary: Current password does not match
 *                 value:
 *                   success: false
 *                   error:
 *                     code: INVALID_CURRENT_PASSWORD
 *                     message: Current password is incorrect.
 *                     timestamp: '2026-12-04T13:00:00.000Z'
 *       403:
 *         description: The account is suspended.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: ACCOUNT_SUSPENDED
 *                 message: This account is suspended.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post("/change-password", authenticate, controller.changePassword);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get the authenticated user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current authenticated user profile.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiSuccessResponse'
 *             example:
 *               success: true
 *               data:
 *                 id: 42
 *                 fullName: Avery Example
 *                 email: avery@example.com
 *                 role: ATTENDEE
 *                 status: ACTIVE
 *               meta:
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       401:
 *         description: Missing or invalid access token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: UNAUTHORIZED
 *                 message: Access denied. Unauthorized.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       403:
 *         description: The account is suspended.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 code: ACCOUNT_SUSPENDED
 *                 message: This account is suspended.
 *                 timestamp: '2026-12-04T13:00:00.000Z'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get("/me", authenticate, controller.me);

export default router;
