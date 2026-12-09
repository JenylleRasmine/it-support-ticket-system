import { redirect, notFound } from "next/navigation"
import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, users, requesters, categories } from "@/db/schema"
import { eq, asc } from "drizzle-orm"

import { canEditTicket, canAssignOtherAgents } from "@/lib/permissions"

import TicketEditForm from "./TicketEditForm"

export default async function EditTicket({
    params,
}: {
    params: Promise<{ ticketId: string }>
}) {
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    const { ticketId } = await params

    const [ticket] = await db
        .select()
        .from(tickets)
        .where(eq(tickets.id, ticketId))
        .limit(1)

    if (!ticket) {
        notFound()
    }

    if (!canEditTicket(
        session.user.role,
        ticket.assignedAgentId,
        session.user.id
    )) {
        redirect("/tickets")
    }

    const canAssign = canAssignOtherAgents(session.user.role)

    const ticketCategories = await db
        .select({
            id: categories.id,
            name: categories.name,
        })
        .from(categories)
        .orderBy(asc(categories.name))

    const requesterItems = await db
        .select({
            id: requesters.id,
            name: requesters.name,
            email: requesters.email,
            department: requesters.department,
        })
        .from(requesters)
        .orderBy(asc(requesters.name))
    
    let assignableUsers: {
        id: string
        name: string
        email: string
    }[] = []

    if (canAssign) {
        assignableUsers = await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
            })
            .from(users)
            .where(eq(users.isActive, true))
            .orderBy(asc(users.name))
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Update Ticket</h1>
                <p className="text-sm text-muted-foreground">Update the support ticket</p>
            </div>
            <TicketEditForm
                ticket={ticket}
                categories={ticketCategories}
                requesters={requesterItems}
                currentUser={{
                    id: session.user.id,
                    name: session.user.name ?? "Unknown User",
                    role: session.user.role,
                }}
                canAssignOtherUsers={canAssign}
                assignableUsers={assignableUsers}
            />
        </div>
    )
}