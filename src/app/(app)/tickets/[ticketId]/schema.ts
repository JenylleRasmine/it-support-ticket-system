import { z } from "zod"

// For updating ticket status
export const updateTicketStatusSchema = z.object({
    ticketId: z.uuid(),
    status: z.enum(["open", "in_progress", "resolved", "closed"])
})

// For archiving/restoring ticket
export const archiveTicketSchema = z.object({
    ticketId: z.uuid(),
})

// For ticket comments
export const createCommentSchema = z.object({
    ticketId: z.uuid(),
    content: z
        .string()
        .trim()
        .min(1, "Comment cannot be empty.")
        .max(5000, "Comment cannot exceed 5000 characters."),
})

export type CreateCommentSchema = z.infer<typeof createCommentSchema>

// For load more 
export const loadMoreSchema = z.object({
    ticketId: z.uuid(),
    cursorCreatedAt: z.coerce.date(),
    cursorId: z.uuid(),
})

export type LoadMoreSchema = z.infer<typeof loadMoreSchema>


