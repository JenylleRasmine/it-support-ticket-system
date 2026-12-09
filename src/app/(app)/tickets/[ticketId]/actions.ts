"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, ticketActivity, type TicketStatus} from "@/db/schema"
import { canViewAllTickets } from "@/lib/permissions"
import { eq, and, inArray } from "drizzle-orm"
import { updateTicketStatusSchema, archiveTicketSchema } from "./schema"
import { ticketStatusOptions } from "@/constants/tickets"

export type UpdateTicketStatusResult =
    | { success: true }
    | { success: false; error: string }

export type ArchiveTicketResult =
    | { success: true }
    | { success: false; error: string }

// For Updating Ticket Status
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

// For Archiving Ticket
export async function archiveTicket(
    ticketId: string
): Promise<ArchiveTicketResult> {
    const result = archiveTicketSchema.safeParse({ ticketId })

    if (!result.success) {
        return {
            success: false,
            error: "Invalid ticket ID",
        }
    }

    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    const permissionCondition = canViewAllTickets(session.user.role)
    ? eq(tickets.id, result.data.ticketId)
    : and(
        eq(tickets.id, result.data.ticketId),
        eq(tickets.assignedAgentId, session.user.id)
    )

    try {
        return await db.transaction(async (tx) => {
            
            // Ticket archive
            const [ticket] = await tx
                .select({
                    status: tickets.status,
                    isArchived: tickets.isArchived,
                })
                .from(tickets)
                .where(
                    permissionCondition
                )
                .limit(1)

            if (!ticket) {
                return {
                    success: false,
                    error: "Ticket state changed. Please refresh and try again."
                }
            }

            if (ticket.isArchived) {
                return {
                    success: false,
                    error: "Ticket is already archived",
                }
            }

            if (ticket.status !== "resolved" && ticket.status !== "closed") {
                return {
                    success: false,
                    error: "Only resolved or closed tickets can be archived",
                }
            }

            // Update ticket archive state
            const updatedTicket = await tx
                .update(tickets)
                .set({ isArchived: true })
                .where(
                    and(
                        permissionCondition,
                        eq(tickets.isArchived, false),
                        inArray(tickets.status, ["resolved", "closed"])
                    )
                )
                .returning({ id: tickets.id })

            if (updatedTicket.length === 0) {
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
                    type: "ticket_archived",
                    description: `Ticket archived.`,
                })

            return { success: true }
        })

    } catch (error) {
        console.error("Failed to archive ticket:", error)

        return {
            success: false,
            error: "Something went wrong while archiving ticket",
        }
    }
}

// For Restoring Ticket
export async function restoreTicket(
    ticketId: string
): Promise<ArchiveTicketResult> {
    const result = archiveTicketSchema.safeParse({ ticketId })

    if (!result.success) {
        return {
            success: false,
            error: "Invalid ticket ID",
        }
    }

    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }
    const permissionCondition = canViewAllTickets(session.user.role)
        ? eq(tickets.id, result.data.ticketId)
        : and(
            eq(tickets.id, result.data.ticketId),
            eq(tickets.assignedAgentId, session.user.id)
        )

    try {
        return await db.transaction(async (tx) => {
            
            // Ticket restore
            const [ticket] = await tx
                .select({
                    isArchived: tickets.isArchived,
                })
                .from(tickets)
                .where(
                    permissionCondition
                )
                .limit(1)

            if (!ticket) {
                return {
                    success: false,
                    error: "Ticket state changed. Please refresh and try again."
                }
            }

            if (!ticket.isArchived) {
                return {
                    success: false,
                    error: "Ticket is already restored",
                }
            }

            // Update ticket archive state
            const updatedTicket = await tx
                .update(tickets)
                .set({ isArchived: false })
                .where(
                    and(
                        permissionCondition,
                        eq(tickets.isArchived, true)
                    )
                )
                .returning({ id: tickets.id })

            if (updatedTicket.length === 0) {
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
                    type: "ticket_restored",
                    description: `Ticket restored.`,
                })

            return { success: true }
        })

    } catch (error) {
        console.error("Failed to restore ticket:", error)

        return {
            success: false,
            error: "Something went wrong while restoring ticket",
        }
    }
}