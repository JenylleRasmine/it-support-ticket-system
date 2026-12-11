"use server"

import { auth } from "@/auth"
import { canManageCategories } from "@/lib/permissions"

import { deleteCategorySchema } from "./schema"
import { db } from "@/db"
import { categories } from "@/db/schema"
import { eq } from "drizzle-orm"

export type DeleteCategoryResult =
    | { success: true }
    | { success: false; error: string }

export async function deleteCategory(
    categoryId: string
): Promise<DeleteCategoryResult> {
    const session = await auth()

    if (!session) {
        return {
            success: false,
            error: "Unauthorized",
        }
    }

    if(!canManageCategories(session.user.role)){
        return {
            success: false,
            error: "You are not allowed to delete category"
        }
    }

    const result = deleteCategorySchema.safeParse({ categoryId })

    if (!result.success) {
        return {
            success: false,
            error: "Invalid category ID",
        }
    }

    try {
        const [deletedCategory] = await db
            .delete(categories)
            .where(eq(categories.id, result.data.categoryId))
            .returning({
                id: categories.id,
            })
        
        if(!deletedCategory){
            return {
                success: false,
                error: "Category not found."
            }
        }

        return {
            success: true,
        }

    } catch (error) {
        console.error("Failed to delete category:", error)

        return {
            success: false,
            error: "Something went wrong while deleting category",
        }
    }
}