import { z } from "zod";

/**
 * 1. INPUT SCHEMAS (For the Controller)
 * Use these to validate 'req.body' before it hits your service.
 */
export const CreateAuthSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
    status: z.enum(["active", "inactive"]).default("active"),
});

// Partial allows users to send only the fields they want to change
export const UpdateAuthSchema = CreateAuthSchema.partial();

/**
 * 2. TYPES (For the Service and Repo)
 * These are the TypeScript definitions inferred from the schemas.
 */
export type CreateAuthInput = z.infer<typeof CreateAuthSchema>;
export type UpdateAuthInput = z.infer<typeof UpdateAuthSchema>;

/**
 * 3. RESPONSE INTERFACE
 * Define what a record looks like when it comes OUT of the DB.
 */
export interface AuthRecord {
    id: string;
    name: string;
    description?: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}