import { auth } from "@/auth"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { tickets, requesters } from "@/db/schema"
import { canViewAllTickets } from "@/lib/permissions"
import { and, eq, ilike, or, desc } from "drizzle-orm"

export async function GET(request: Request) {
    const session = await auth()

    if (!session) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        )
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")?.trim()

    if (!query || query.length > 100) {
        return NextResponse.json([])
    }

    const canViewAll = canViewAllTickets(session.user.role)

    const visibilityCondition = canViewAll
        ? undefined
        : eq(tickets.assignedAgentId, session.user.id)

    const searchCondition = or(
        ilike(tickets.title, `%${query}%`),
        ilike(requesters.name, `%${query}%`),
        ilike(requesters.email, `%${query}%`)
    )

    const suggestions = await db
        .select({
            id: tickets.id,
            title: tickets.title,
            requesterName: requesters.name,
        })
        .from(tickets)
        .innerJoin(requesters, eq(tickets.requesterId, requesters.id))
        .where(
            and(
                searchCondition,
                visibilityCondition
            )
        )
        .orderBy(desc(tickets.createdAt))
        .limit(5)
    
    return NextResponse.json(suggestions)
}