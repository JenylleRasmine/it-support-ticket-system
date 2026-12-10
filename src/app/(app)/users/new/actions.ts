"use server"

import { auth } from "@/auth"
import { canManageUsers } from "@/lib/permissions"
import { db } from "@/db"
import { users, type UserRole} from "@/db/schema"

import { createUserSchema, type CreateUserSchema } from "./schema"

import bcrypt from "bcryptjs"

import { eq } from "drizzle-orm"

export type CreatedUser = {
    id: string
    name: string
    email: string
    role: UserRole
}

export type CreateUserResult =
    | {
        success: true
        user: CreatedUser
    }
    | {
        success: false
        error: string
    }

export async function createUser( data: CreateUserSchema): Promise<CreateUserResult> {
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
            error: "You are not allowed to create users.",
        }
    }

    const result = createUserSchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid user data"
        }
    }

    try {
        const existingUser = await db.query.users.findFirst({
            where: eq(users.email, result.data.email),
        })

        if (existingUser) {
            return {
                success: false,
                error: "A user with this email already exists.",
            }
        }

        const passwordHash = await bcrypt.hash(result.data.password, 10)

        // Create User
        const [user] = await db
            .insert(users)
            .values({
                name: result.data.name,
                email: result.data.email,
                passwordHash,
                role: result.data.role
            })
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role,
            })
        
        if (!user) {
            return {
                success: false,
                error: "Failed to create user.",
            }
        }
        
        return {
            success: true,
            user,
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

        console.error("Failed to create user:", error)

        return {
            success: false,
            error: "Something went wrong while creating the user.",
        }
    }
}