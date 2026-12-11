import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { canManageCategories } from "@/lib/permissions"
import { db } from "@/db"
import { categories, tickets } from "@/db/schema"
import { asc, or, ilike, and, count, eq } from "drizzle-orm"

import { formatDate } from "@/lib/format"

import Link from "next/link"

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"

import { SquarePen } from "lucide-react"

import CategorySearch from "./CategorySearch"
import DeleteCategoryButton from "./[categoryId]/DeleteCategoryButton"

export default async function Categories({
    searchParams,
} : {
    searchParams: Promise<{
        q?: string
        page?: string
}>}) {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    if (!canManageCategories(session.user.role)) {
        redirect("/dashboard")
    }

    const { q, page } = await searchParams
    
    const searchQuery = q?.trim()

    const categoryControlsKey = [
        searchQuery ?? "",
        page ?? "",
    ].join("-")

    function getPageHref(pageNumber: number) {
        const params = new URLSearchParams()

        if (searchQuery) params.set("q", searchQuery)

        params.set("page", String(pageNumber))

        return `/categories?${params.toString()}`
    }
        
    const searchCondition = searchQuery 
        ? or (
          ilike(categories.name, `%${searchQuery}%`),
        ) 
        : undefined

    const categoryConditions = and(
        searchCondition,
    )

    const categoryCount = await db
        .select({total: count()})
        .from(categories)
        .where(categoryConditions)
    
    const totalCategories = categoryCount[0].total

    const limit = 10

    const totalPages = Math.max(1, Math.ceil(totalCategories/limit))

    const parsedPage = Number(page)

    const currentPage = Number.isInteger(parsedPage) && parsedPage > 0
        ? parsedPage
        : 1
    
    const safePage = Math.min(currentPage, totalPages)

    const offset = (safePage - 1) * limit

    const startItem = totalCategories === 0 ? 0 : offset + 1

    const endItem = Math.min(offset + limit, totalCategories)
        
    const categoriesList = await db
        .select({
            id: categories.id,
            name: categories.name,
            description: categories.description,
            createdAt: categories.createdAt,
            ticketCount: count(tickets.id),
        })
        .from(categories)
        .leftJoin(tickets, eq(categories.id, tickets.categoryId))
        .where(categoryConditions)
        .groupBy(categories.id)
        .orderBy(asc(categories.name))
        .limit(limit)
        .offset(offset)

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Categories</h1>
                <p className="text-sm text-muted-foreground">
                    Manage and track categories.
                </p>
            </div>

            <form action="/categories" method="GET" className="min-w-0 flex-1">
                <div key={categoryControlsKey} className="flex flex-col gap-53">
                    <div className="flex flex-col gap-1 w-full sm:w-auto sm:max-w-lg">
                        <h2 className="font-semibold">Search</h2> 
                        <CategorySearch initialQuery={searchQuery}/>
                    </div>                
                </div>
            </form>

            <Link 
                href="/categories/new"
                className="self-start sm:self-end w-fit group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
            >
                Add Category
            </Link>

            {categoriesList.length === 0 ? (
                <p className="text-muted-foreground">No categories found.</p>
            ) : (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Tickets</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {categoriesList.map((category) => (
                                <TableRow key={category.id}>
                                    <TableCell className="font-medium">
                                        {category.name}
                                    </TableCell>

                                    <TableCell>{category.description ?? "No description."}</TableCell>

                                    <TableCell>{category.ticketCount}</TableCell>

                                    <TableCell className="text-muted-foreground">
                                        {formatDate(category.createdAt)}
                                    </TableCell>

                                    <TableCell className="flex gap-2">
                                        <Link 
                                            href={`/categories/${category.id}`}
                                            aria-label={`View Category: ${category.name}`}
                                            className="inline-flex items-center justify-center rounded-md p-2 hover:bg-accent"
                                        >
                                            <SquarePen className="size-4"/>
                                        </Link>  

                                        <DeleteCategoryButton
                                            categoryId={category.id}
                                            categoryName={category.name}
                                            compact
                                        />                                 
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Showing {startItem}–{endItem} of {totalCategories} categories
                </p>

                {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                        <Link
                            href={getPageHref(safePage - 1)}
                            aria-disabled={safePage === 1}
                            tabIndex={safePage === 1 ? -1 : undefined}
                            className={`rounded-md border px-4 py-2 text-sm font-medium ${
                            safePage === 1
                                ? "pointer-events-none opacity-50"
                                : "hover:bg-accent"
                            }`}
                        >
                            Previous
                        </Link>

                        <Link
                            href={getPageHref(safePage + 1)}
                            aria-disabled={safePage === totalPages}
                            tabIndex={safePage === totalPages ? -1 : undefined}
                            className={`rounded-md border px-4 py-2 text-sm font-medium ${
                            safePage === totalPages
                                ? "pointer-events-none opacity-50"
                                : "hover:bg-accent"
                            }`}
                        >
                            Next
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}