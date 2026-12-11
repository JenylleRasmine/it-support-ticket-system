import { z } from "zod"

export const createCategorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(2,"Name must be at least 2 characters")
        .max(100, "Name must be 150 characters or fewer"),
    description: z
        .string()
        .trim()
        .max(300, "Description must be 150 characters or fewer")
        .optional()
        .or(z.literal(""),)
})

export type CreateCategorySchema = z.infer<typeof createCategorySchema>
