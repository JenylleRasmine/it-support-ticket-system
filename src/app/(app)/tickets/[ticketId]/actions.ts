"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, ticketActivity, ticketComments, users, type TicketStatus} from "@/db/schema"
import { canViewAllTickets } from "@/lib/permissions"
import { eq, and, inArray, or, lt, desc } from "drizzle-orm"
import { 
    updateTicketStatusSchema, 
    archiveTicketSchema, 
    createCommentSchema, 
    loadMoreSchema,
    type CreateCommentSchema,
    type LoadMoreSchema,
} from "./schema"
import { ticketStatusOptions } from "@/constants/tickets"

import { revalidatePath } from "next/cache"

export type UpdateTicketStatusResult =
    | { success: true }
    | { success: false; error: string }

export type ArchiveTicketResult =
    | { success: true }
    | { success: false; error: string }

export type CreateCommentResult =
    | {
        success: true
        comment: {
            id: string
            content: string
            createdAt: Date
            updatedAt: Date
            authorName: string
        }
    }
    | { success: false; error: string }

export type LoadMoreActivitiesResult =
    | {
        success: true
        activities: {
            id: string
            description: string
            createdAt: Date
            actorName: string | null
        }[]
        hasMore: boolean
    }
    | {
        success: false
        error: string
    }

export type LoadMoreCommentsResult =
    | {
        success: true
        comments: {
            id: string
            content: string
            createdAt: Date
            updatedAt: Date
            authorName: string
        }[]
        hasMore: boolean
        }
    | {
        success: false
        error: string
        }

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

     const permissionCondition = canViewAllTickets(session.user.role)
        ? eq(tickets.id, result.data.ticketId)
        : and(
            eq(tickets.id, result.data.ticketId),
            eq(tickets.assignedAgentId, session.user.id)
        )

    try {
        return await db.transaction(async (tx) => {


            
            // Ticket status
            const [ticket] = await tx
                .select({
                    status: tickets.status,
                    isArchived: tickets.isArchived,
                })
                .from(tickets)
                .where(permissionCondition)
                .limit(1)

            if (!ticket) {
                return {
                    success: false,
                    error: "Ticket not found or unauthorized",
                }
            }

            if (ticket.isArchived) {
                return { 
                    success: false, 
                    error: "Cannot update an archived ticket." 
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
                    and(
                        permissionCondition,
                        eq(tickets.isArchived, false)
                    )
                )
                .returning({ id: tickets.id })

            if (updateStatus.length === 0) {
                return {
                    success: false,
                    error: "Ticket could not be updated. It may have been archived or you may not have permission.",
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

// For Creating Comment
export async function createComment(
    input: CreateCommentSchema
): Promise<CreateCommentResult> {
    const parsed = createCommentSchema.safeParse(input)

    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message ?? "Invalid comment data.",
        }
    }

    const { ticketId, content } = parsed.data

    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "You must be logged in to comment.",
        }
    }

    const permissionCondition = canViewAllTickets(session.user.role)
        ? eq(tickets.id, ticketId)
        : and(
            eq(tickets.id, ticketId),
            eq(tickets.assignedAgentId, session.user.id)
        )

    try {
        const result = await db.transaction<CreateCommentResult>(async (tx) => {

            //Get ticket
            const [ticket] = await tx
                .select({ id: tickets.id })
                .from(tickets)
                .where(permissionCondition)
                .limit(1)

            if (!ticket) {
                return {
                    success: false,
                    error: "Ticket not found or you don't have permission to comment.",
                }
            }
            
            // Get comment author's name
            const [author] = await tx
                .select({
                    authorName: users.name,
                })
                .from(users)
                .where(eq(users.id, session.user.id))
                .limit(1)

            if (!author) {
                return {
                    success: false,
                    error: "Failed to retrieve comment author.",
                }
            }

            // Create Comment
            const [ticketComment] = await tx
                .insert(ticketComments)
                .values({
                    ticketId,
                    authorId: session.user.id,
                    content,
                })
                .returning({
                    id: ticketComments.id,
                    content: ticketComments.content,
                    createdAt: ticketComments.createdAt,
                    updatedAt: ticketComments.updatedAt,
                })

            if (!ticketComment) {
                return {
                    success: false,
                    error: "Failed to create comment.",
                }
            }

            // Ticket activity
            await tx
                .insert(ticketActivity)
                .values({
                    ticketId: ticket.id,
                    actorId: session.user.id,
                    type: "comment_added",
                    description: "Comment added",
                })

            return {
                success: true,
                comment: {
                    ...ticketComment,
                    authorName: author.authorName,
                },
            }
        })

        if (!result.success) {
            return result
        }

        revalidatePath(`/tickets/${ticketId}`)

        return result

    } catch (error) {
        console.error("Failed to create comment:", error)

        return {
            success: false,
            error: "Failed to create comment.",
        }
    }
}

// For Loading More Activities
export async function loadMoreActivities(
    input: LoadMoreSchema
): Promise<LoadMoreActivitiesResult> {
    const parsed = loadMoreSchema.safeParse(input)

    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message ?? "Invalid input.",
        }
    }

    const { ticketId, cursorCreatedAt, cursorId } = parsed.data
    
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "You must be logged in to view activity history.",
        }
    }

    const permissionCondition = canViewAllTickets(session.user.role)
        ? eq(tickets.id, ticketId)
        : and(
            eq(tickets.id, ticketId),
            eq(tickets.assignedAgentId, session.user.id)
        )

    try {
        const [ticket] = await db
            .select({ id: tickets.id })
            .from(tickets)
            .where(permissionCondition)
            .limit(1)

        if (!ticket) {
            return {
                success: false,
                error: "Ticket not found or you don't have permission to view its activity.",
            }
        }

        const olderActivities = await db
            .select({
                id: ticketActivity.id,
                description: ticketActivity.description,
                createdAt: ticketActivity.createdAt,
                actorName: users.name,
            })
            .from(ticketActivity)
            .leftJoin(users, eq(ticketActivity.actorId, users.id))
            .where(
                and(
                    eq(ticketActivity.ticketId, ticketId),
                    or(
                        lt(ticketActivity.createdAt, cursorCreatedAt),
                        and(
                            eq(ticketActivity.createdAt, cursorCreatedAt),
                            lt(ticketActivity.id, cursorId)
                        )
                    )
                )
            )
            .orderBy(desc(ticketActivity.createdAt), desc(ticketActivity.id))
            .limit(6)

        const hasMore = olderActivities.length > 5
        const activities = olderActivities.slice(0, 5)

        return {
            success: true,
            activities,
            hasMore,
        }
    } catch (error) {
        console.error("Failed to load more activities:", error)

        return {
            success: false,
            error: "Failed to load more activities.",
        }
    }
}

// For Loading More Comments
export async function loadMoreComments(
    input: LoadMoreSchema
): Promise<LoadMoreCommentsResult> {
    const parsed = loadMoreSchema.safeParse(input)

    if (!parsed.success) {
        return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid input.",
        }
    }

    const { ticketId, cursorCreatedAt, cursorId } = parsed.data

    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "You must be logged in to view comments.",
        }
    }

    const permissionCondition = canViewAllTickets(session.user.role)
        ? eq(tickets.id, ticketId)
        : and(
            eq(tickets.id, ticketId),
            eq(tickets.assignedAgentId, session.user.id)
        )

    try {
        const [ticket] = await db
            .select({ id: tickets.id })
            .from(tickets)
            .where(permissionCondition)
            .limit(1)

        if (!ticket) {
        return {
            success: false,
            error: "Ticket not found or you don't have permission to view its comments.",
        }
        }

        const olderComments = await db
            .select({
                id: ticketComments.id,
                content: ticketComments.content,
                createdAt: ticketComments.createdAt,
                updatedAt: ticketComments.updatedAt,
                authorName: users.name,
            })
            .from(ticketComments)
            .innerJoin(users, eq(ticketComments.authorId, users.id))
            .where(
                and(
                    eq(ticketComments.ticketId, ticketId),
                    or(
                        lt(ticketComments.createdAt, cursorCreatedAt),
                        and(
                            eq(ticketComments.createdAt, cursorCreatedAt),
                            lt(ticketComments.id, cursorId)
                        )
                    )
                )
            )
            .orderBy(desc(ticketComments.createdAt), desc(ticketComments.id))
            .limit(6)

        const hasMore = olderComments.length > 5
        const comments = olderComments.slice(0, 5)
        return {
            success: true,
            comments,
            hasMore,
        }
    } catch (error) {
        console.error("Failed to load more comments:", error)

        return {
            success: false,
            error: "Failed to load more comments.",
        }
    }
}