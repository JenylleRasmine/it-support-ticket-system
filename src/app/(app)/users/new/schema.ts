import { z } from "zod"

export const createUserSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(2,"Name must be at least 2 characters")
            .max(150, "Name must be 150 characters or fewer"),
        email: z.email().trim().toLowerCase(),
        password: z
            .string()
            .min(8,"Password must be at least 8 characters"),
        confirmPassword: z.string(),
        role: z.enum(["admin", "agent"]),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    })

export type CreateUserSchema = z.infer<typeof createUserSchema>
