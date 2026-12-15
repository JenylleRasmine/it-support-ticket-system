"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { changePasswordSchema, type ChangePasswordSchema, } from "./schema"

export type ChangePasswordResult =
    | {
        success: true
    }
    | {
        success: false
        error: string
    }

export async function changePassword( data: ChangePasswordSchema ): Promise<ChangePasswordResult> {
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    const result = changePasswordSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid password data.",
        }
    }

    try {
        // Check is user exist
        const targetUser = await db.query.users.findFirst({
            columns: {
                passwordHash: true,
            },
            where: eq(users.id, session.user.id),
        })

        if (!targetUser) {
            return {
                success: false,
                error: "User not found.",
            }
        }

        // Verify current password
        const passwordMatch = await bcrypt.compare(
            result.data.currentPassword,
            targetUser.passwordHash
        )

        if(!passwordMatch){
            return {
                success: false,
                error: "Current password is incorrect."
            }
        }

        // For same password match
        const samePassword = await bcrypt.compare(
            result.data.newPassword,
            targetUser.passwordHash
        )

        if (samePassword) {
            return {
                success: false,
                error: "Your new password must be different from your current password.",
            }
        }

        const passwordHash = await bcrypt.hash(result.data.newPassword, 10)

        await db
            .update(users)
            .set({
                passwordHash,
            })
            .where(eq(users.id, session.user.id))

        return {
            success: true,
        }
    } catch (error) {
        console.error("Failed to change password:", error)

        return {
            success: false,
            error: "Something went wrong while changing your password.",
        }
    }
}