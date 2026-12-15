"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { users } from "@/db/schema"

import { updateProfileSchema, type UpdateProfileSchema } from "./schema"

import { and, eq, ne } from "drizzle-orm"

export type UpdatedProfile = {
    id: string
    name: string
    email: string
}

export type UpdatedProfileResult =
    | {
        success: true
        user: UpdatedProfile
    }
    | {
        success: false
        error: string
    }

export async function updateProfile( data: UpdateProfileSchema): Promise<UpdatedProfileResult> {
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    const result = updateProfileSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid profile data"
        }
    }

    try {
        // Check if another user already uses this email
        const existingEmail = await db.query.users.findFirst({
            where: and(
                eq(users.email, result.data.email),
                ne(users.id, session.user.id)
            ),
        })

        if (existingEmail) {
            return {
                success: false,
                error: "A user with this email already exists.",
            }
        }

        // Update profile
        const [updatedProfile] = await db
            .update(users)
            .set({
                name: result.data.name,
                email: result.data.email,
            })
            .where(eq(users.id, session.user.id))
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
            })

        if (!updatedProfile) {
            return {
                success: false,
                error: "Profile not found.",
            }
        }

        return {
            success: true,
            user: updatedProfile,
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
                error: "A user with this email already exists.",
            }
        }

        console.error("Failed to update profile:", error)

        return {
            success: false,
            error: "Something went wrong while updating your account.",
        }
    }
}