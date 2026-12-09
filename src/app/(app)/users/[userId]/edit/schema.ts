import { z } from "zod"

export const updateUserSchema = z.object({
    userId: z.uuid(),
    name: z
        .string()
        .min(2,"Name must be at least 2 characters"),
    email: z.email().trim().toLowerCase(),
    role: z.enum(["admin", "agent"]),
});

export type UpdateUserSchema = z.infer<typeof updateUserSchema>
