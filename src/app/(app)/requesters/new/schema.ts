import { z } from "zod"

export const createRequesterSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2,"Name must be at least 2 characters")
        .max(150, "Name must be 150 characters or fewer"),
    email: z.email().trim().toLowerCase(),
    department: z
        .string()
        .trim()
        .min(2,"Department must be at least 2 characters")
        .max(150, "Department must be 150 characters or fewer"),
})

export type CreateRequesterSchema = z.infer<typeof createRequesterSchema>
