"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, ticketActivity, type TicketStatus} from "@/db/schema"
import { canViewAllTickets } from "@/lib/permissions"
import { eq, and } from "drizzle-orm"
import { updateTicketStatusSchema } from "./schema"
import { ticketStatusOptions } from "@/constants/tickets"

export type UpdateTicketStatusResult =
    | { success: true }
    | { success: false; error: string }

export async function updateTicketStatus(
  ticketId: string,
  status: TicketStatus
): Promise<UpdateTicketStatusResult> {
    const result = updateTicketStatusSchema.safeParse({
        ticketId,
        status
    })

    if (!result.success) {
        return{
            success: false,
            error: "Invalid ticket status"
        }
    }

    const session = await auth()

    if(!session) {
        return { success: false, error: "Unauthorized"}
    }

    try {
        return await db.transaction(async (tx) => {
            
            // Ticket status
            const [ticket] = await tx
                .select({
                    status: tickets.status,
                })
                .from(tickets)
                .where(
                    canViewAllTickets(session.user.role)
                    ? eq(tickets.id, result.data.ticketId)
                    : and(
                        eq(tickets.id, result.data.ticketId),
                        eq(tickets.assignedAgentId, session.user.id)
                    )
                )
                .limit(1)

            if (!ticket) {
                return {
                    success: false,
                    error: "Ticket not found or unauthorized",
                }
            }

            if (ticket.status === result.data.status) {
                return { success: true }
            }

            // Update ticket status
            const updateStatus = await tx
                .update(tickets)
                .set({ status: result.data.status })
                .where(
                    canViewAllTickets(session.user.role)
                    ? eq(tickets.id, result.data.ticketId)
                    : and(
                        eq(tickets.id, result.data.ticketId),
                        eq(tickets.assignedAgentId, session.user.id)
                    )
                )
                .returning({ id: tickets.id })

            if (updateStatus.length === 0) {
                return {
                    success: false,
                    error: "Ticket not found or unauthorized",
                }
            }

            // Ticket activity
            await tx
                .insert(ticketActivity)
                .values({
                    ticketId: result.data.ticketId,
                    actorId: session.user.id,
                    type: "status_changed",
                    description: `Status changed from ${ticketStatusOptions[ticket.status].label} to ${ticketStatusOptions[result.data.status].label}`,
                })

            return { success: true }
        })

    } catch (error) {
        console.error("Failed to update ticket status:", error)

        return {
            success: false,
            error: "Something went wrong while updating ticket status",
        }
    }
}