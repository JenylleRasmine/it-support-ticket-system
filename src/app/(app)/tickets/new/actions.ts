"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, requesters, categories, users, ticketActivity, type TicketPriority } from "@/db/schema"
import { eq, and } from "drizzle-orm"

import { createTicketSchema, type CreateTicketSchema } from "./schema"

export type CreatedTicket = {
    id: string
    title: string
    description: string
    priority: TicketPriority
}

export type CreateTicketResult =
    | {
        success: true
        ticket: CreatedTicket
    }
    | {
        success: false
        error: string
    }

export async function createTicket( data: CreateTicketSchema): Promise<CreateTicketResult> {
    const result = createTicketSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid ticket"
        }
    }

    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    if (
        session.user.role !== "admin" &&
        session.user.role !== "agent"
    ) {
        return {
            success: false,
            error: "You are not allowed to create tickets.",
        }
    }

    const assignedAgentId =
        session.user.role === "agent"
            ? session.user.id
            : result.data.assignedAgentId

    try {
        // Check if requester exists
        const [requester] = await db
            .select({ id: requesters.id })
            .from(requesters)
            .where(eq(
                requesters.id, 
                result.data.requesterId
            ))
            .limit(1)

        if (!requester) {
            return {
                success: false,
                error: "Selected requester does not exist"
            }
        }

        // Check if category exists
        if (result.data.categoryId !== null) {
            const [category] = await db
                .select({ id: categories.id })
                .from(categories)
                .where(eq(categories.id, result.data.categoryId))
                .limit(1)

            if (!category) {
                return {
                    success: false,
                    error: "Selected category does not exist",
                }
            }
        }

        // Check if assignee exists
        const [assignedUser] = await db
            .select({
                id: users.id,
            })
            .from(users)
            .where(and(
                eq(users.id, assignedAgentId),
                eq(users.isActive, true)
            ))
            .limit(1)

        if (!assignedUser) {
            return {
                success: false,
                error: "Selected assignee does not exist or is inactive",
            }
        }

        // Create ticket
        const ticket = await db.transaction(async (tx) => {
            const [ticket] = await tx
                .insert(tickets)
                .values({
                    requesterId: result.data.requesterId,
                    title: result.data.title,
                    description: result.data.description,
                    categoryId: result.data.categoryId,
                    priority: result.data.priority,
                    assignedAgentId,
                    createdByUserId: session.user.id,
                })
                .returning({
                    id: tickets.id,
                    title: tickets.title,
                    description: tickets.description,
                    priority: tickets.priority,
                })

            if (!ticket) {
                throw new Error("Ticket was not created.")
            }
            
            // Ticket activity
            await tx
                .insert(ticketActivity)
                .values({
                    ticketId: ticket.id,
                    actorId: session.user.id,
                    type: "ticket_created",
                    description: "Ticket created",
                })

            return ticket

        })

        return {
            success: true,
            ticket,
        }


    } catch (error) {
        console.error("Failed to create ticket:", error)

        return {
            success: false,
            error: "Something went wrong while creating the ticket.",
        }
    }
}