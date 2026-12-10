import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { canManageRequesters } from "@/lib/permissions"
import { db } from "@/db"
import { requesters } from "@/db/schema"
import { asc, or, ilike, and, count } from "drizzle-orm"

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

import RequesterSearch from "./RequesterSearch"

export default async function Requester({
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

    const role = session.user.role

    const { q, page } = await searchParams
    
    const searchQuery = q?.trim()

    const requesterControlsKey = [
        searchQuery ?? "",
        page ?? "",
    ].join("-")

    function getPageHref(pageNumber: number) {
        const params = new URLSearchParams()

        if (searchQuery) params.set("q", searchQuery)
        
        params.set("page", String(pageNumber))

        return `/requesters?${params.toString()}`
    }
        
    const searchCondition = searchQuery 
        ? or (
          ilike(requesters.name, `%${searchQuery}%`),
          ilike(requesters.email, `%${searchQuery}%`),
        ) 
        : undefined

    const requesterConditions = and(
        searchCondition,
    )

    const requesterCount = await db
        .select({total: count()})
        .from(requesters)
        .where(requesterConditions)
    
    const totalRequesters = requesterCount[0].total

    const limit = 10

    const totalPages = Math.max(1, Math.ceil(totalRequesters/limit))

    const parsedPage = Number(page)

    const currentPage = Number.isInteger(parsedPage) && parsedPage > 0
        ? parsedPage
        : 1
    
    const safePage = Math.min(currentPage, totalPages)

    const offset = (safePage - 1) * limit

    const startItem = totalRequesters === 0 ? 0 : offset + 1

    const endItem = Math.min(offset + limit, totalRequesters)
        
    const requesterList = await db
        .select({
            id: requesters.id,
            name: requesters.name,
            email: requesters.email,
            department: requesters.department,
            createdAt: requesters.createdAt,
        })
        .from(requesters)
        .where(requesterConditions)
        .orderBy(asc(requesters.name))
        .limit(limit)
        .offset(offset)

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Requesters</h1>
                <p className="text-sm text-muted-foreground">
                    Manage and track requesters.
                </p>
            </div>

            <div className="flex flex-col gap-1">
                <h2 className="font-semibold">Search</h2> 

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <form action="/requesters" method="GET" className="min-w-0 flex-1">
                        <div key={requesterControlsKey} className="flex flex-wrap items-center gap-3">
                            <div className="w-full sm:w-auto sm:min-w-85">
                                <RequesterSearch initialQuery={searchQuery}/>
                            </div>
                        
                        </div>
                    </form>

                    <Link 
                        href="/requesters/new"
                        className="self-start w-fit group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
                    >
                        Add Requester
                    </Link>
                </div>
            </div>

            {requesterList.length === 0 ? (
                <p className="text-muted-foreground">No requester found.</p>
            ) : (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead>Created</TableHead>
                                {canManageRequesters(role) && (
                                    <TableHead>Action</TableHead>
                                )}
                                
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {requesterList.map((requester) => (
                                <TableRow key={requester.id}>
                                    <TableCell className="font-medium">
                                        {requester.name}
                                    </TableCell>

                                    <TableCell>{requester.email}</TableCell>

                                    <TableCell>{requester.department}</TableCell>

                                    <TableCell className="text-muted-foreground">
                                        {formatDate(requester.createdAt)}
                                    </TableCell>
                                    
                                    {canManageRequesters(role) && (
                                        <TableCell className="flex gap-2">
                                            <Link 
                                                href={`/requesters/${requester.id}`}
                                                aria-label={`View Requester: ${requester.name}`}
                                                className="inline-flex items-center justify-center rounded-md p-2 hover:bg-accent"
                                            >
                                                <SquarePen className="size-4"/>
                                            </Link>                                   
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Showing {startItem}–{endItem} of {totalRequesters} requesters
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