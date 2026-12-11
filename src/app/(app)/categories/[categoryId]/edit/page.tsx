import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { canManageCategories} from "@/lib/permissions"
import { db } from "@/db"
import { categories } from "@/db/schema"
import { eq } from "drizzle-orm"

import CategoryEditForm from "./CategoryEditForm"

export default async function EditCategory({
    params,
} : {
    params: Promise<{ categoryId: string}>
}) {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    if(!canManageCategories(session.user.role)){
        redirect("/dashboard")
    }

    const { categoryId } = await params

    const [category] = await db
        .select({
            id: categories.id,
            name: categories.name,
            description: categories.description,
        })
        .from(categories)
        .where(eq(categories.id, categoryId))
        .limit(1)
    
    if(!category){
        notFound()
    }

    return (
        <div className="flex flex-col gap-6 max-w-lg">
            <div>
                <h1 className="text-2xl font-semibold">Edit Category</h1>
                <p className="text-sm text-muted-foreground">
                    Update and edit category.
                </p>
            </div>
            <CategoryEditForm category={category}/>
        </div>
    )
}