import { auth } from "@/auth"
import { canManageCategories } from "@/lib/permissions"
import { redirect } from "next/navigation"

import CategoryForm from "./CategoryForm"

export default async function NewCatgeory() {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    if(!canManageCategories(session.user.role)){
        redirect("/dashboard")
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Add Category</h1>
                <p className="text-sm text-muted-foreground">
                    Add a new category.
                </p>
            </div>

            <div className="max-w-xl">
                <CategoryForm/>
            </div>
        </div>
    )
}