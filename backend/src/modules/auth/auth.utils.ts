import { z } from "zod";

/**
 * ==============================================
 * BLUEPRINT UTILITIES
 * ==============================================
 * This file contains validation schemas, types,
 * and interfaces for the Auth module.
 * 
 * - Input Schemas: Zod schemas for validation
 * - Types: TypeScript types for service layer
 * - Interfaces: Database record shapes
 * ==============================================
 */

/**
 * INPUT VALIDATION SCHEMAS
 * 
 * Used in controllers to validate incoming request data
 * before passing it to the service layer.
 */
export const CreateAuthSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
    status: z.enum(["active", "inactive"]).default("active"),
});

/**
 * UPDATE VALIDATION SCHEMA
 * 
 * Partial version of create schema - allows updating
 * only specific fields without requiring all fields.
 */
export const UpdateAuthSchema = CreateAuthSchema.partial();

/**
 * SERVICE LAYER TYPES
 * 
 * TypeScript types inferred from validation schemas.
 * Use these in service and repository functions.
 */
export type CreateAuthInput = z.infer<typeof CreateAuthSchema>;
export type UpdateAuthInput = z.infer<typeof UpdateAuthSchema>;

/**
 * DATABASE RECORD INTERFACE
 * 
 * Represents the complete blueprint record structure
 * as it exists in the database (including auto-generated fields).
 */
export interface AuthRecord {
    id: string;
    name: string;
    description?: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}