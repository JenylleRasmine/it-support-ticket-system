import { auth } from "@/auth"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { requesters } from "@/db/schema"
import { ilike, or, asc } from "drizzle-orm"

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

    const searchCondition = or(
        ilike(requesters.name, `%${query}%`),
        ilike(requesters.email, `%${query}%`),
    )

    const suggestions = await db
        .select({
            id: requesters.id,
            name: requesters.name,
            email: requesters.email,
            department: requesters.department,
        })
        .from(requesters)
        .where(searchCondition)
        .orderBy(asc(requesters.name))
        .limit(5)

    return NextResponse.json(suggestions)
}