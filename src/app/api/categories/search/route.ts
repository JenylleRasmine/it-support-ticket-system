import { auth } from "@/auth"
import { canManageCategories } from "@/lib/permissions"
import { NextResponse } from "next/server"

import { db } from "@/db"
import { categories } from "@/db/schema"
import { ilike, asc } from "drizzle-orm"

export async function GET(request: Request) {
    const session = await auth()
    
    if (!session) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        )
    }

    if (!canManageCategories(session.user.role)) {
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

    const searchCondition = ilike(
        categories.name, `%${query}%`
    )

    const suggestions = await db
        .select({
            id: categories.id,
            name: categories.name,
        })
        .from(categories)
        .where(searchCondition)
        .orderBy(asc(categories.name))
        .limit(5)

    return NextResponse.json(suggestions)
}