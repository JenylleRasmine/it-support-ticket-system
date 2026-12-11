"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { categories } from "@/db/schema"

import { createCategorySchema, type CreateCategorySchema } from "./schema"

import { canManageCategories } from "@/lib/permissions"

export type CreatedCategory = {
    id: string 
    name: string 
    description: string | null
}

export type CreateCategoryResult =
    | {
        success: true
        category: CreatedCategory
    }
    | {
        success: false
        error: string
    }

export async function createCategory( data: CreateCategorySchema): Promise<CreateCategoryResult> {
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    if (!canManageCategories(session.user.role)) {
            return {
                success: false,
                error: "You are not allowed to create category.",
            }
        }

    const result = createCategorySchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid category data"
        }
    }

    try {
        // Create Category
        const [category] = await db
            .insert(categories)
            .values({
                name: result.data.name,
                description: result.data.description || null,
            })
            .returning({
                id: categories.id,
                name: categories.name,
                description: categories.description,
            })
        
        if (!category) {
            return {
                success: false,
                error: "Failed to create category.",
            }
        }
        
        return {
            success: true,
            category,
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
                error: "A category with this name already exists.",
            }
        }

        console.error("Failed to create category:", error)

        return {
            success: false,
            error: "Something went wrong while creating the category.",
        }
    }
}