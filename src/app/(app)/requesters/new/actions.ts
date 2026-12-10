"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { requesters } from "@/db/schema"

import { createRequesterSchema, type CreateRequesterSchema } from "./schema"

import { eq } from "drizzle-orm"

export type CreatedRequester = {
    id: string
    name: string
    email: string
    department: string
}

export type CreateRequesterResult =
    | {
        success: true
        requester: CreatedRequester
    }
    | {
        success: false
        error: string
    }

export async function createRequester( data: CreateRequesterSchema): Promise<CreateRequesterResult> {
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    const result = createRequesterSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid requester data"
        }
    }

    try {
        const existingRequester = await db.query.requesters.findFirst({
            where: eq(requesters.email, result.data.email),
        })

        if (existingRequester) {
            return {
                success: false,
                error: "A requester with this email already exists.",
            }
        }

        // Create Requester
        const [requester] = await db
            .insert(requesters)
            .values({
                name: result.data.name,
                email: result.data.email,
                department: result.data.department
            })
            .returning({
                id: requesters.id,
                name: requesters.name,
                email: requesters.email,
                department: requesters.department,
            })
        
        if (!requester) {
            return {
                success: false,
                error: "Failed to create requester.",
            }
        }
        
        return {
            success: true,
            requester,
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

        console.error("Failed to create requester:", error)

        return {
            success: false,
            error: "Something went wrong while creating the requester.",
        }
    }
}