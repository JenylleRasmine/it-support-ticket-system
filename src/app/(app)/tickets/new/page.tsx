import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { db } from "@/db"
import { categories, requesters, users } from "@/db/schema"
import { canAssignOtherAgents } from "@/lib/permissions"
import { asc, eq } from "drizzle-orm"

import TicketForm from "./TicketForm"

export default async function New() {
    const session = await auth()

    if(!session) {
        redirect("/login")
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
                <h1 className="text-2xl font-semibold">Create Ticket</h1>
                <p className="text-sm text-muted-foreground">Create a new support ticket</p>
            </div>

            <TicketForm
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