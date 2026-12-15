import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { canManageUsers } from "@/lib/permissions"
import { db } from "@/db"
import { users } from "@/db/schema"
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
import { Button } from "@/components/ui/button"

import { SquarePen } from "lucide-react"

import UserSearch from "./UserSearch"
import UserFilters from "./UserFilters"

import { userRoles } from "@/constants/users"

export default async function Users({
    searchParams,
} : {
    searchParams: Promise<{
        q?: string
        role?: string
        status?: string
        page?: string
}>}) {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    if (!canManageUsers(session.user.role)) {
        redirect("/dashboard")
    }

    const { q, role, status, page } = await searchParams
    
    const searchQuery = q?.trim()

    const clearFiltersParams = new URLSearchParams()

    if (searchQuery) {
        clearFiltersParams.set("q", searchQuery)
    }

    const clearFiltersHref = clearFiltersParams.size > 0
    ? `/users?${clearFiltersParams.toString()}`
    : "/users"

    const userControlsKey = [
        searchQuery ?? "",
        role ?? "",
        status ?? "",
        page ?? "",
    ].join("-")

    function getPageHref(pageNumber: number) {
        const params = new URLSearchParams()

        if (searchQuery) params.set("q", searchQuery)
        
        if (selectedRole) params.set("role", selectedRole)

        if (selectedStatus !== "active") {
            params.set("status", selectedStatus)
        }

        params.set("page", String(pageNumber))

        return `/users?${params.toString()}`
    }
        
    const searchCondition = searchQuery 
        ? or (
          ilike(users.name, `%${searchQuery}%`),
          ilike(users.email, `%${searchQuery}%`),
        ) 
        : undefined

    const selectedRole = userRoles.find(
        (userRole) => userRole === role
    )

    const roleCondition = selectedRole 
        ? eq(users.role, selectedRole)
        : undefined
    
    const selectedStatus = ["active", "inactive", "all"].find(
        (currentStatus) => currentStatus === status
    ) ?? "active"

    const statusCondition =
        selectedStatus === "active"
            ? eq(users.isActive, true)
            : selectedStatus === "inactive"
                ? eq(users.isActive, false)
                : undefined

    const userConditions = and(
        searchCondition,
        roleCondition,
        statusCondition,
    )

    const userCount = await db
        .select({total: count()})
        .from(users)
        .where(userConditions)
    
    const totalUsers = userCount[0].total

    const limit = 10

    const totalPages = Math.max(1, Math.ceil(totalUsers/limit))

    const parsedPage = Number(page)

    const currentPage = Number.isInteger(parsedPage) && parsedPage > 0
        ? parsedPage
        : 1
    
    const safePage = Math.min(currentPage, totalPages)

    const offset = (safePage - 1) * limit

    const startItem = totalUsers === 0 ? 0 : offset + 1

    const endItem = Math.min(offset + limit, totalUsers)
        
    const usersList = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            isActive: users.isActive,
            createdAt: users.createdAt,
        })
        .from(users)
        .where(userConditions)
        .orderBy(asc(users.name))
        .limit(limit)
        .offset(offset)

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Users</h1>
                <p className="text-sm text-muted-foreground">
                    Manage and track users.
                </p>
            </div>

            <form action="/users" method="GET" className="min-w-0 flex-1">
                <div key={userControlsKey} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1 w-full sm:w-auto sm:max-w-lg">
                        <h2 className="font-semibold">Search</h2> 
                        <UserSearch 
                            initialQuery={searchQuery}
                            currentUserId={session.user.id}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <h2 className="font-semibold">Filters</h2>
                        <div className="flex flex-col gap-2 sm:items-center sm:flex-row">
                            <UserFilters 
                                initialRole={role} 
                                initialStatus={status}
                            />
                            
                            <div className="flex items-center justify-end flex-wrap gap-2 sm:justify-start">
                                <Link
                                    href={clearFiltersHref}
                                    className="text-sm text-muted-foreground hover:text-foreground whitespace-nowrap"
                                >
                                    Clear Filter
                                </Link>

                                <Button type="submit" className="cursor-pointer">
                                    Apply
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>


            <Link 
                href="/users/new"
                className="self-start sm:self-end w-fit group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
            >
                Add User
            </Link>

            {usersList.length === 0 ? (
                <p className="text-muted-foreground">No users found.</p>
            ) : (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {usersList.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">
                                        {user.name}
                                        {user.id === session.user.id && (
                                            <span className="ml-2 text-xs text-muted-foreground font-medium">
                                                (Me)
                                            </span>
                                        )}
                                    </TableCell>

                                    <TableCell>{user.email}</TableCell>

                                    <TableCell>{user.role}</TableCell>

                                    <TableCell>
                                        <span
                                            className={
                                                user.isActive
                                                    ? "text-green-600"
                                                    : "text-muted-foreground"
                                            }
                                        >
                                            {user.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </TableCell>

                                    <TableCell className="text-muted-foreground">
                                        {formatDate(user.createdAt)}
                                    </TableCell>

                                    <TableCell className="flex gap-2">
                                        <Link 
                                            href={`/users/${user.id}`}
                                            aria-label={`View User: ${user.name}`}
                                            className="inline-flex items-center justify-center rounded-md p-2 hover:bg-accent"
                                        >
                                            <SquarePen className="size-4"/>
                                        </Link>                                   
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Showing {startItem}–{endItem} of {totalUsers} users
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