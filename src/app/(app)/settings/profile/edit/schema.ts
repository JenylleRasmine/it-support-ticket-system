import { z } from "zod"

export const updateProfileSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2,"Name must be at least 2 characters")
        .max(150, "Name must be 150 characters or fewer"),
    email: z.email().trim().toLowerCase(),
});

export type UpdateProfileSchema = z.infer<typeof updateProfileSchema>
