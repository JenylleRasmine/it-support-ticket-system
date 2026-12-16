import { auth } from "@/auth"
import { canManageUsers } from "@/lib/permissions"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { users } from "@/db/schema"
import { ilike, or, asc } from "drizzle-orm"

export async function GET(request: Request) {
    const session = await auth()
    
    if (!session) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        )
    }

    if (!canManageUsers(session.user.role)) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 403 }
        )
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")?.trim()

    if (!query || query.length > 100) {
        return NextResponse.json([])
    }

    const searchCondition = or(
        ilike(users.name, `%${query}%`),
        ilike(users.email, `%${query}%`),
    )

    const suggestions = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
        })
        .from(users)
        .where(searchCondition)
        .orderBy(asc(users.name))
        .limit(5)

    return NextResponse.json(suggestions)
}