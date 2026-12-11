"use server"

import { auth } from "@/auth"
import { canManageCategories } from "@/lib/permissions"
import { db } from "@/db"
import { categories } from "@/db/schema"

import { updateCategorySchema, type UpdateCategorySchema } from "./schema"

import { eq } from "drizzle-orm"

export type UpdatedCategory = {
    id: string
    name: string
    description:  string | null
}

export type UpdatedCategoryResult =
    | {
        success: true
        category: UpdatedCategory 
    }
    | {
        success: false
        error: string
    }

export async function updateCategory( data: UpdateCategorySchema): Promise<UpdatedCategoryResult> {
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
            error: "You are not allowed to update category.",
        }
    }

    const result = updateCategorySchema.safeParse(data)

    if (!result.success) {
        return {
            success: false,
            error: "Invalid category data"
        }
    }

    try {
        // Update category
        const [updatedCategory] = await db
            .update(categories)
            .set({
                name: result.data.name,
                description: result.data.description || null,
            })
            .where(eq(categories.id, result.data.categoryId))
            .returning({
                id: categories.id,
                name: categories.name,
                description: categories.description,
            })

        if (!updatedCategory) {
            return {
                success: false,
                error: "Category not found.",
            }
        }

        return {
            success: true,
            category: updatedCategory,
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

        console.error("Failed to update category:", error)

        return {
            success: false,
            error: "Something went wrong while updating the category.",
        }
    }
}