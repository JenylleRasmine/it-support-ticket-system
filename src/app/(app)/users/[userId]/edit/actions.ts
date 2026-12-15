"use server"

import { auth } from "@/auth"
import { canManageUsers } from "@/lib/permissions"
import { db } from "@/db"
import { users, type UserRole} from "@/db/schema"

import { updateUserSchema, type UpdateUserSchema } from "./schema"

import { and, eq, ne } from "drizzle-orm"

export type UpdatedUser = {
    id: string
    name: string
    email: string
    role: UserRole
}

export type UpdatedUserResult =
    | {
        success: true
        user: UpdatedUser
    }
    | {
        success: false
        error: string
    }

export async function updateUser( data: UpdateUserSchema): Promise<UpdatedUserResult> {
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    if (!canManageUsers(session.user.role)) {
        return {
            success: false,
            error: "You are not allowed to update users.",
        }
    }

    const result = updateUserSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid user data"
        }
    }

    try {
        // Admin can't change their own role
        if (
            result.data.userId === session.user.id &&
            result.data.role !== "admin"
        ) {
            return {
                success: false,
                error: "You cannot change your own role.",
            }
        }
        
        const [targetUser] = await db
            .select({
                role: users.role,
                isActive: users.isActive,
            })
            .from(users)
            .where(eq(users.id, result.data.userId))
            .limit(1)

        if (!targetUser) {
            return {
                success: false,
                error: "User not found.",
            }
        }

        // Last admin role protection
        if (
            targetUser.role === "admin" &&
            targetUser.isActive &&
            result.data.role === "agent"
        ) { 
            const anotherActiveAdmin = await db.query.users.findFirst({
                where: and(
                    eq(users.role, "admin"),
                    eq(users.isActive, true),
                    ne(users.id, result.data.userId)
                )
            })

            if (!anotherActiveAdmin) {
                return {
                    success: false,
                    error: "Cannot demote the last active admin."
                }
            }
        }

        // Check if another user already uses this email
        const existingEmail = await db.query.users.findFirst({
            where: and(
                eq(users.email, result.data.email),
                ne(users.id, result.data.userId)
            ),
        })

        if (existingEmail) {
            return {
                success: false,
                error: "A user with this email already exists.",
            }
        }

        // Update user
        const [updatedUser] = await db
            .update(users)
            .set({
                name: result.data.name,
                email: result.data.email,
                role: result.data.role,
            })
            .where(eq(users.id, result.data.userId))
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role,
            })

        if (!updatedUser) {
            return {
                success: false,
                error: "User not found.",
            }
        }

        return {
            success: true,
            user: updatedUser,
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

        console.error("Failed to update user:", error)

        return {
            success: false,
            error: "Something went wrong while updating the user.",
        }
    }
}