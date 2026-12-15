"use server"

import { auth } from "@/auth"
import { canManageUsers } from "@/lib/permissions"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq, and, ne } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { resetPasswordSchema, type ResetPasswordSchema, } from "./schema"

export type DeactivatedUser = {
    id: string
    name: string
    isActive: boolean
}

export type DeactivateUserResult =
    | {
        success: true
        user: DeactivatedUser
    }
    | {
        success: false
        error: string
    }

export type ResetUserPasswordResult =
    | {
        success: true
    }
    | {
        success: false
        error: string
    }

// For Deactivating User Account
export async function deactivateUser( userId: string ): Promise<DeactivateUserResult> {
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
            error: "You are not allowed to deactivate users.",
        }
    }

    try {
        // Check if user exist
        const targetUser = await db.query.users.findFirst({
            where: eq(users.id, userId),
        })

        if(!targetUser){
            return {
                success: false,
                error: "User not found.",
            }
        }

        // Check if user is already inactive
        if (!targetUser.isActive) {
            return {
                success: false,
                error: "This account is already inactive.",
            }
        }

        // For self-deactivation protection
        if (targetUser.id === session.user.id) {
            return{
                success: false,
                error: "This account cannot be deactivated"
            }
        }

        // For last remaining admin account
        if (targetUser.role === "admin") {
            const lastAdminAccount = await db.query.users.findFirst({
                where: and(
                    eq(users.role, "admin"),
                    eq(users.isActive, true),
                    ne(users.id, userId)
                )
            })

            if (!lastAdminAccount) {
                return {
                    success: false,
                    error: "This account is the last remaining admin account and cannot be deactivated"
                }
            }
        }

        // Deactivate Account
        const [deactivatedUser] = await db
            .update(users)
            .set({
                isActive: false,
            })
            .where(
                and(
                    eq(users.id, userId),
                    eq(users.isActive, true)
                )
            )
            .returning({
                id: users.id,
                name: users.name,
                isActive: users.isActive,
            })

        if(!deactivatedUser){
            return{
                success: false,
                error: "This account is already inactive or could not be deactivated."
            }
        }
        
        return{
            success: true,
            user: deactivatedUser
        }
    } catch (error) {
        console.error("Failed to deactivate user:", error)

        return {
            success: false,
            error: "Something went wrong while deactivating the user.",
        }
    }
}

// For Reactivating User Account
export async function reactivateUser(userId: string): Promise<DeactivateUserResult> {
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
            error: "You are not allowed to reactivate users.",
        }
    }

    try {
        // Check if user exist
        const targetUser = await db.query.users.findFirst({
            where: eq(users.id, userId),
        })

        if (!targetUser) {
            return {
                success: false,
                error: "User not found.",
            }
        }

        // Check if user is already active
        if (targetUser.isActive) {
            return {
                success: false,
                error: "This account is already active.",
            }
        }

        // Reactivate User
        const [reactivatedUser] = await db
            .update(users)
            .set({
                isActive: true,
            })
            .where(
                and(
                    eq(users.id, userId),
                    eq(users.isActive, false)
                )
            )
            .returning({
                id: users.id,
                name: users.name,
                isActive: users.isActive,
            })

        if (!reactivatedUser) {
            return {
                success: false,
                error: "This account is already active or could not be reactivated.",
            }
        }

        return {
            success: true,
            user: reactivatedUser,
        }
    } catch (error) {
        console.error("Failed to reactivate user:", error)

        return {
            success: false,
            error: "Something went wrong while reactivating the user.",
        }
    }
}

// For User Password Reset
export async function resetUserPassword( data: ResetPasswordSchema ): Promise<ResetUserPasswordResult> {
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
            error: "You are not allowed to reset user passwords.",
        }
    }

    const result = resetPasswordSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid password data.",
        }
    }

    try {
        // Check is user exist
        const targetUser = await db.query.users.findFirst({
            where: eq(users.id, result.data.userId),
        })

        if (!targetUser) {
            return {
                success: false,
                error: "User not found.",
            }
        }

        const passwordHash = await bcrypt.hash(result.data.password, 10)

        await db
            .update(users)
            .set({
                passwordHash,
            })
            .where(eq(users.id, result.data.userId))

        return {
            success: true,
        }
    } catch (error) {
        console.error("Failed to reset user password:", error)

        return {
            success: false,
            error: "Something went wrong while resetting the password.",
        }
    }
}
