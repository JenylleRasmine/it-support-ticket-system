"use server";

import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, requesters, categories, users, ticketActivity, type TicketPriority } from "@/db/schema"
import { canEditTicket, canAssignOtherAgents } from "@/lib/permissions"
import { eq, and } from "drizzle-orm"
import { updateTicketSchema, type UpdateTicketSchema } from "./schema"

export type UpdatedTicket = {
    id: string
    title: string
    description: string
    priority: TicketPriority
    requesterId: string
    requesterName: string
    categoryId: string | null
    categoryName: string | null
    assignedAgentId: string
    assignedAgentName: string
}


export type UpdateTicketResult =
    | { success: true; ticket: UpdatedTicket }
    | { success: false; error: string }

export async function updateTicket(
    data: UpdateTicketSchema
): Promise<UpdateTicketResult> {
    const result = updateTicketSchema.safeParse(data);

    if (!result.success) {
        return {
            success: false,
            error: "Invalid ticket information",
        };
    }

    const session = await auth();

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        };
    }

    try {
        return await db.transaction(async (tx) => {
            const [ticket] = await tx
                .select({
                    id: tickets.id,
                    title: tickets.title,
                    description: tickets.description,
                    priority: tickets.priority,
                    requesterId: tickets.requesterId,
                    requesterName: requesters.name,
                    categoryId: tickets.categoryId,
                    categoryName: categories.name,
                    assignedAgentId: tickets.assignedAgentId,
                    assignedAgentName: users.name,
                    isArchived: tickets.isArchived,
                })
                .from(tickets)
                .innerJoin(
                    requesters, 
                    eq(tickets.requesterId, requesters.id)
                )
                .leftJoin(
                    categories, 
                    eq(tickets.categoryId, categories.id)
                )
                .innerJoin(users, 
                    eq(tickets.assignedAgentId, users.id)
                )
                .where(
                    eq(tickets.id, result.data.ticketId)
                )
                .limit(1);

            if (!ticket) {
                return {
                    success: false,
                    error: "Ticket not found",
                };
            }

            if (ticket.isArchived) {
                return {
                    success: false,
                    error: "Archived tickets must be restored before editing.",
                }
            }

            if (!canEditTicket(
                    session.user.role,
                    ticket.assignedAgentId,
                    session.user.id
                )
            ) {
                return {
                    success: false,
                    error: "You are not authorized to edit this ticket",
                };
            }

            const canAssign = canAssignOtherAgents(session.user.role);

            const assignedAgentId = canAssign
                ? result.data.assignedAgentId ?? ticket.assignedAgentId
                : ticket.assignedAgentId;

            const updatedValues = {
                title: result.data.title,
                description: result.data.description,
                requesterId: result.data.requesterId,
                categoryId: result.data.categoryId,
                priority: result.data.priority,
                assignedAgentId,
            };

            const activities = [];

            if (ticket.title !== updatedValues.title) {
                activities.push({
                    ticketId: ticket.id,
                    actorId: session.user.id,
                    type: "title_changed" as const,
                    description: `Title changed from "${ticket.title}" to "${updatedValues.title}"`,
                });
            }

            if (ticket.description !== updatedValues.description) {
                activities.push({
                    ticketId: ticket.id,
                    actorId: session.user.id,
                    type: "description_changed" as const,
                    description: "Description was updated",
                });
            }

            if (ticket.requesterId !== updatedValues.requesterId) {
                const [newRequester] = await tx
                    .select({
                        name: requesters.name,
                    })
                    .from(requesters)
                    .where(
                        eq(requesters.id, updatedValues.requesterId)
                    )
                    .limit(1)
                
                if (!newRequester) {
                    throw new Error("Requester not found");
                }

                activities.push({
                    ticketId: ticket.id,
                    actorId: session.user.id,
                    type: "requester_changed" as const,
                    description: `Requester changed from ${ticket.requesterName} to ${newRequester.name}`
                })
            }

            if (ticket.categoryId !== updatedValues.categoryId) {
                if (updatedValues.categoryId === null) {
                    activities.push({
                        ticketId: ticket.id,
                        actorId: session.user.id,
                        type: "category_changed" as const,
                        description: `Category changed from ${ticket.categoryName} to Uncategorized`,
                    })
                } else {
                    const [newCategory] = await tx
                        .select({
                            name: categories.name,
                        })
                        .from(categories)
                        .where(eq(categories.id, updatedValues.categoryId))
                        .limit(1)

                    if (!newCategory) {
                        throw new Error("Category not found")
                    }

                    activities.push({
                        ticketId: ticket.id,
                        actorId: session.user.id,
                        type: "category_changed" as const,
                        description: `Category changed from ${ticket.categoryName ?? "Uncategorized"} to ${newCategory.name}`,
                    })
                }
            }


            if (ticket.priority !== updatedValues.priority) {
                activities.push({
                    ticketId: ticket.id,
                    actorId: session.user.id,
                    type: "priority_changed" as const,
                    description: `Priority changed from ${ticket.priority} to ${updatedValues.priority}`,
                });
            }

            if (ticket.assignedAgentId !== updatedValues.assignedAgentId) {
                const [newAssignedName] = await tx
                    .select({
                        name: users.name
                    })
                    .from(users)
                    .where(and(
                        eq(users.id, updatedValues.assignedAgentId),
                        eq(users.isActive, true)
                    ))
                    .limit(1)

                if (!newAssignedName) {
                    throw new Error("Selected assignee does not exist or is inactive");
                }

                activities.push({
                    ticketId: ticket.id,
                    actorId: session.user.id,
                    type: "ticket_assigned" as const,
                    description: `Ticket reassigned from ${ticket.assignedAgentName} to ${newAssignedName.name}`,
                });
            }

            const updatePermissionCondition =
                session.user.role === "admin"
                    ? eq(tickets.id, ticket.id)
                    : and(
                        eq(tickets.id, ticket.id),
                        eq(tickets.assignedAgentId, session.user.id)
                    )

            // Update Ticket
            const updatedRows = await tx
                .update(tickets)
                .set({
                    title: updatedValues.title,
                    description: updatedValues.description,
                    requesterId: updatedValues.requesterId,
                    categoryId: updatedValues.categoryId,
                    priority: updatedValues.priority,
                    assignedAgentId: updatedValues.assignedAgentId,
                })
                .where(
                    and(
                        updatePermissionCondition,
                        eq(tickets.isArchived, false)
                    )
                )
                .returning({ id: tickets.id })
            
            if (updatedRows.length === 0) {
                return {
                    success: false,
                    error: "Ticket could not be updated. It may have been archived.",
                }
            }

            // Ticket Activity
            if (activities.length > 0) {
                await tx
                    .insert(ticketActivity)
                    .values(activities);
            }

            // Query Updated Ticket
            const [updatedTicket] = await tx
                .select({
                    id: tickets.id,
                    title: tickets.title,
                    description: tickets.description,
                    priority: tickets.priority,
                    requesterName: requesters.name,
                    categoryName: categories.name,
                    assignedAgentName: users.name,
                    requesterId: tickets.requesterId,
                    categoryId: tickets.categoryId,
                    assignedAgentId: tickets.assignedAgentId,
                })
                .from(tickets)
                .innerJoin(
                    requesters,
                    eq(tickets.requesterId, requesters.id)
                )
                .leftJoin(
                    categories,
                    eq(tickets.categoryId, categories.id)
                )
                .innerJoin(
                    users,
                    eq(tickets.assignedAgentId, users.id)
                )
                .where(eq(tickets.id, ticket.id))
                .limit(1)
            
            if (!updatedTicket) {
                throw new Error("Updated ticket could not be found.");
            }

            return {
                success: true,
                ticket: updatedTicket,
            }
        })

    } catch (error) {
        console.error("Failed to update ticket:", error);

        return {
            success: false,
            error: "Failed to update ticket. Please try again.",
        };
    }
}