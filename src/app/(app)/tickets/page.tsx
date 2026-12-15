import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, requesters, categories, users } from "@/db/schema"
import { eq, desc, and, or, ilike, asc, count, isNull } from "drizzle-orm"
import { canViewAllTickets } from "@/lib/permissions"
import { 
  ticketStatusOptions, 
  ticketPriorityOptions, 
  ticketStatuses,
  ticketPriorities
} from "@/constants/tickets"

import {getStatusColor, getPriorityColor} from "@/lib/ticket-styles"
import { formatDate } from "@/lib/format"

import { redirect } from "next/navigation"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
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

import TicketSearch from "./TicketSearch"
import TicketFilters from "./TicketFilters"
import TicketArchiveButton from "./[ticketId]/TicketArchiveButton"

export default async function Tickets({
  searchParams,
}: {
  searchParams: Promise<{ 
    filter?: string
    q?: string
    status?: string
    priority?: string
    category?: string
    assignee?: string
    page?: string
  }>
}) {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  const { filter, q, status, priority, category, assignee, page } = await searchParams

  const searchQuery = q?.trim()

  const clearFiltersParams = new URLSearchParams()

  if (searchQuery) {
    clearFiltersParams.set("q", searchQuery)
  }

  if (filter) {
    clearFiltersParams.set("filter", filter)
  }

  const clearFiltersHref = clearFiltersParams.size > 0
    ? `/tickets?${clearFiltersParams.toString()}`
    : "/tickets"

  const ticketControlsKey = [
    filter ?? "all",
    searchQuery ?? "",
    status ?? "",
    priority ?? "",
    category ?? "",
    assignee ?? "",
    page ?? "",
  ].join("-")

  function getPageHref(pageNumber: number) {
    const params = new URLSearchParams()

    if (searchQuery) params.set("q", searchQuery)
    if (filter) params.set("filter", filter)
    if (status) params.set("status", status)
    if (priority) params.set("priority", priority)
    if (category) params.set("category", category)
    if (assignee) params.set("assignee", assignee)

    params.set("page", String(pageNumber))

    return `/tickets?${params.toString()}`
  }

  const canViewAll = canViewAllTickets(session.user.role)

  const showAssigneeFilter = canViewAll && filter !== "assigned"

  const visibilityCondition = canViewAll && filter !== "assigned"
    ? undefined
    : eq(tickets.assignedAgentId, session.user.id)
  
  const archiveCondition = eq(
    tickets.isArchived,
    filter === "archived"
  )

  const searchCondition = searchQuery
    ? or (
      ilike(tickets.title, `%${searchQuery}%`),
      ilike(requesters.name, `%${searchQuery}%`),
      ilike(requesters.email, `%${searchQuery}%`),
    ) 
    : undefined
  
  const selectedStatus = ticketStatuses.find(
      (ticketStatus) => ticketStatus === status
  )

  const statusCondition = selectedStatus
      ? eq(tickets.status, selectedStatus)
      : undefined

  const selectedPriority = ticketPriorities.find(
      (ticketPriority) => ticketPriority === priority
  )

  const priorityCondition = selectedPriority
      ? eq(tickets.priority, selectedPriority)
      : undefined
  
  const activeCategories = await db 
    .selectDistinct({
      id: categories.id,
      name: categories.name
    })
    .from(categories)
    .innerJoin(
      tickets,
      eq(tickets.categoryId, categories.id)
    )
    .where(visibilityCondition)
    .orderBy(asc(categories.name))
  
  const selectedCategory = activeCategories.find(
      (ticketCategory) => ticketCategory.id === category
  )

  const categoryCondition =
      category === "uncategorized"
          ? isNull(tickets.categoryId)
          : selectedCategory
              ? eq(tickets.categoryId, selectedCategory.id)
              : undefined

  const assignees = await db
    .select({
      id: users.id,
      name: users.name
    })
    .from(users)
    .orderBy(asc(users.name))
  
  const selectedAssignee = assignees.find(
    (ticketAssignee) => ticketAssignee.id === assignee
  )

  const assigneeCondition = showAssigneeFilter && selectedAssignee
    ? eq(tickets.assignedAgentId, selectedAssignee.id)
    : undefined
  
  const ticketConditions = and(
    visibilityCondition,
    archiveCondition,
    searchCondition,
    statusCondition,
    priorityCondition,
    categoryCondition,
    assigneeCondition,
  )
  
  const ticketCount = await db
    .select({total: count()})
    .from(tickets)
    .innerJoin(
      requesters,
      eq(tickets.requesterId, requesters.id)
    )
    .where(ticketConditions)

  const totalTickets = ticketCount[0].total

  const limit = 10

  const totalPages = Math.max(1, Math.ceil(totalTickets / limit))

  const parsedPage = Number(page)
  
  const currentPage = Number.isInteger(parsedPage) && parsedPage > 0
    ? parsedPage
    : 1

  const safePage = Math.min(currentPage, totalPages)

  const offset = (safePage - 1) * limit

  const startItem = totalTickets === 0 ? 0 : offset + 1

  const endItem = Math.min(offset + limit, totalTickets)

  const ticketList = await db
    .select({
      id: tickets.id,
      title: tickets.title,
      status: tickets.status,
      priority: tickets.priority,
      requesterName: requesters.name,
      assigneeId: users.id,
      assigneeName: users.name,
      categoryName: categories.name,
      createdAt: tickets.createdAt,
      isArchived: tickets.isArchived,
    })
    .from(tickets)
    .innerJoin(
      requesters,
      eq(tickets.requesterId, requesters.id)
    )
    .innerJoin(
      users,
      eq(tickets.assignedAgentId, users.id)
    )
    .leftJoin(
      categories,
      eq(tickets.categoryId, categories.id)
    )
    .where(ticketConditions)
    .orderBy(desc(tickets.createdAt), desc(tickets.id))
    .limit(limit)
    .offset(offset)
  
  const pageTitle =
    filter === "archived"
        ? "Archived Tickets"
        : filter === "assigned"
            ? "Assigned to Me"
            : "All Tickets"

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{pageTitle}</h1>
        <p className="text-sm text-muted-foreground">
          Manage and track support requests.
        </p>
      </div>

      <div>

      </div>
      <form action="/tickets" method="GET" className="min-w-0 flex-1">
        <div key={ticketControlsKey} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 w-full sm:w-auto sm:max-w-lg">
            <h2 className="font-semibold">Search</h2>
            <TicketSearch initialQuery={searchQuery} />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-semibold">Filters</h2>
            <div className="flex flex-col gap-2 sm:items-center sm:flex-row">
              <TicketFilters
                initialStatus={status}
                initialPriority={priority}
                initialCategory={category}
                categories={activeCategories}
                initialAssignee={assignee}
                assignees={assignees}
                showAssigneeFilter={showAssigneeFilter}
                currentUserId={session.user.id}
              />

              <div className="flex items-center justify-end flex-wrap gap-2 sm:justify-start">
                <Link
                  href={clearFiltersHref}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Clear Filters
                </Link>

                <Button type="submit" className="cursor-pointer">
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </div>

        {filter && (
          <input
            type="hidden"
            name="filter"
            value={filter}
          />
        )}
      </form>

      <Link 
          href="/tickets/new"
          className="self-start sm:self-end w-fit group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
      >
          Add Ticket
      </Link>

      {ticketList.length === 0 ? (
        <p className="text-muted-foreground">No tickets found.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket</TableHead>
                <TableHead>Requester</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {ticketList.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">{ticket.title}</TableCell>

                  <TableCell>{ticket.requesterName}</TableCell>

                  <TableCell>
                    {ticket.assigneeName}
                    {ticket.assigneeId === session.user.id && (
                        <span className="ml-2 text-xs text-muted-foreground font-medium">
                            (Me)
                        </span>
                    )}
                  </TableCell>

                  <TableCell>{ticket.categoryName ?? "Uncategorized"}</TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getStatusColor(ticket.status)}
                    >
                      {ticketStatusOptions[ticket.status].label}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getPriorityColor(ticket.priority)}
                    >
                      {ticketPriorityOptions[ticket.priority].label}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {formatDate(ticket.createdAt)}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                        <Link
                          href={`/tickets/${ticket.id}`}
                          aria-label={`View ticket: ${ticket.title}`}
                          className="inline-flex items-center justify-center rounded-md p-2 hover:bg-accent"
                        >
                          <SquarePen className="size-4" />
                        </Link>

                        {filter === "archived" ? (
                            <TicketArchiveButton
                                ticketId={ticket.id}
                                isArchived={ticket.isArchived}
                                compact
                            />
                        ) : (
                            (ticket.status === "resolved" || ticket.status === "closed") && (
                                <TicketArchiveButton
                                    ticketId={ticket.id}
                                    isArchived={ticket.isArchived}
                                    compact
                                />
                            )
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {startItem}–{endItem} of {totalTickets} tickets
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
