"use server"

import { auth } from "@/auth"
import { canManageRequesters } from "@/lib/permissions"
import { db } from "@/db"
import { requesters } from "@/db/schema"

import { updateRequesterSchema, type UpdateRequesterSchema } from "./schema"

import { and, eq, ne } from "drizzle-orm"

export type UpdatedRequester = {
    id: string
    name: string
    email: string
    department: string
}

export type UpdatedRequesterResult =
    | {
        success: true
        requester: UpdatedRequester
    }
    | {
        success: false
        error: string
    }

export async function updateRequester( data: UpdateRequesterSchema): Promise<UpdatedRequesterResult> {
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    if (!canManageRequesters(session.user.role)) {
        return {
            success: false,
            error: "You are not allowed to update requester.",
        }
    }

    const result = updateRequesterSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid requester data"
        }
    }

    try {
        // Check if another requester already uses this email
        const existingEmail = await db.query.requesters.findFirst({
            where: and(
                eq(requesters.email, result.data.email),
                ne(requesters.id, result.data.requesterId)
            ),
        })

        if (existingEmail) {
            return {
                success: false,
                error: "A requester with this email already exists.",
            }
        }

        // Update requester
        const [updatedRequester] = await db
            .update(requesters)
            .set({
                name: result.data.name,
                email: result.data.email,
                department: result.data.department,
            })
            .where(eq(requesters.id, result.data.requesterId))
            .returning({
                id: requesters.id,
                name: requesters.name,
                email: requesters.email,
                department: requesters.department,
            })

        if (!updatedRequester) {
            return {
                success: false,
                error: "Requester not found.",
            }
        }

        return {
            success: true,
            requester: updatedRequester,
        }

    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === "23505"
        ) {
            return {
                success: false,
                error: "A requester with this email already exists.",
            }
        }

        console.error("Failed to update requester:", error)

        return {
            success: false,
            error: "Something went wrong while updating the requester.",
        }
    }
}