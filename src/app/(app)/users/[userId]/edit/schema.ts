import { z } from "zod"

export const updateUserSchema = z.object({
    userId: z.uuid(),
    name: z
        .string()
        .trim()
        .min(2,"Name must be at least 2 characters")
        .max(150, "Name must be 150 characters or fewer"),
    email: z.email().trim().toLowerCase(),
    role: z.enum(["admin", "agent"]),
});

export type UpdateUserSchema = z.infer<typeof updateUserSchema>
