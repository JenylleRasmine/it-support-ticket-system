import { z } from "zod";

export const updateTicketSchema = z.object({
    ticketId: z.uuid(),
    requesterId: z.uuid(),
    title: z
        .string()
        .trim()
        .min(3, "Title must be at least 3 characters")
        .max(200, "Title must be less than 200 characters"),
    description: z
        .string()
        .trim()
        .min(10, "Description must be at least 10 characters long"),
    categoryId: z.uuid().nullable(),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    assignedAgentId: z.uuid().optional(),
});

export type UpdateTicketSchema = z.infer<typeof updateTicketSchema>;