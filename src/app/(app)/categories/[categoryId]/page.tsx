
import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { canManageCategories,} from "@/lib/permissions"
import { formatDate } from "@/lib/format"
import { db } from "@/db"
import { categories } from "@/db/schema"
import { eq } from "drizzle-orm"

import Link from "next/link"
import { Pencil } from "lucide-react"

import DeleteCategoryButton from "./DeleteCategoryButton"

export default async function RequesterDetails({
    params,
}: {
    params: Promise<{ categoryId: string }>
}) {
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    if (!canManageCategories(session.user.role)) {
        redirect("/dashboard")
    }

    const { categoryId } = await params

    const [categoryDetail] = await db
        .select({
            id: categories.id,
            name: categories.name,
            description: categories.description,
            createdAt: categories.createdAt,
            updatedAt: categories.updatedAt,
        })
        .from(categories)
        .where(eq(categories.id, categoryId))
        .limit(1)

    if (!categoryDetail) {
        notFound()
    }

    return (
        <div className="flex w-full max-w-3xl flex-col gap-6">
            {/* Page Heading */}
            <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground">
                    Category Details
                </p>

                <h1 className="text-2xl font-semibold">
                    {categoryDetail.name}
                </h1>

                <p className="text-sm text-muted-foreground break-all">
                    Category ID: {categoryDetail.id}
                </p>
            </div>

            {/* User Information */}
            <section className="flex flex-col gap-5 rounded-xl border p-5">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Category Information</h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Name
                        </p>
                        <p className="font-medium break-all">
                            {categoryDetail.name}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Description
                        </p>
                        <p className="font-medium">
                            {categoryDetail.description ?? "No description"}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Created
                        </p>
                        <p className="font-medium">
                            {formatDate(categoryDetail.createdAt)}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Updated
                        </p>
                        <p className="font-medium">
                            {formatDate(categoryDetail.updatedAt)}
                        </p>
                    </div>
                </div>
            </section>

            {/* Account Actions */}
            <section className="flex flex-col gap-3">
                <h2 className="font-semibold">Actions</h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Link
                        href={`/categories/${categoryDetail.id}/edit`}
                        className="inline-flex h-8 items-center justify-center gap-1.5 group/button shrink-0 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-p"
                    >
                        <Pencil className="size-4" />
                        Edit Categories
                    </Link>
                    
                    <DeleteCategoryButton 
                        categoryId={categoryDetail.id}
                        categoryName={categoryDetail.name}
                    />
                </div>
            </section>
        </div>
    )
}
