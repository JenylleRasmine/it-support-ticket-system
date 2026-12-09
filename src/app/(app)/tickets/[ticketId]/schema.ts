import { z } from "zod"

export const updateTicketStatusSchema = z.object({
    ticketId: z.uuid(),
    status: z.enum(["open", "in_progress", "resolved", "closed"])
})

export const archiveTicketSchema = z.object({
    ticketId: z.uuid(),
})