import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { tickets, requesters, users, categories } from "@/db/schema"
import { eq, and, sql, count, desc } from "drizzle-orm"

import Link from "next/link"

import { 
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

import { getStatusColor, getPriorityColor } from "@/lib/ticket-styles"
import { ticketStatusOptions, ticketPriorityOptions } from "@/constants/tickets"
import { formatDate } from "@/lib/format"

import { SquarePen } from "lucide-react"

export default async function Dashboard() {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  const ticketStatsCondition =
    session.user.role === "admin"
        ? eq(tickets.isArchived, false)
        : and(
            eq(tickets.isArchived, false),
            eq(tickets.assignedAgentId, session.user.id)
        )

  const [ticketStats] = await db
    .select({
        total: count(),
        open: sql<number>`count(*) filter (where ${tickets.status} = 'open')`,
        inProgress: sql<number>`count(*) filter (where ${tickets.status} = 'in_progress')`,
        resolved: sql<number>`count(*) filter (where ${tickets.status} = 'resolved')`,
        closed: sql<number>`count(*) filter (where ${tickets.status} = 'closed')`,
    })
    .from(tickets)
    .where(ticketStatsCondition)

  const stats = [
    {
      label: "Total Tickets",
      value: ticketStats.total,
    },
    {
      label: "Open",
      value: ticketStats.open,
    },
    {
      label: "In Progress",
      value: ticketStats.inProgress,
    },
    {
      label: "Resolved",
      value: ticketStats.resolved,
    },
    {
      label: "Closed",
      value: ticketStats.closed,
    },
  ]

  const [priorityStats] = await db
    .select({
        low: sql<number>`count(*) filter (where ${tickets.priority} = 'low')::int`,
        medium: sql<number>`count(*) filter (where ${tickets.priority} = 'medium')::int`,
        high: sql<number>`count(*) filter (where ${tickets.priority} = 'high')::int`,
        urgent: sql<number>`count(*) filter (where ${tickets.priority} = 'urgent')::int`,
    })
    .from(tickets)
    .where(ticketStatsCondition)

  const priorities = [
    { 
      label: "Low", 
      value: priorityStats.low 
    },
    { 
      label: "Medium", 
      value: priorityStats.medium 
    },
    { 
      label: "High", 
      value: priorityStats.high 
    },
    { 
      label: "Urgent", 
      value: priorityStats.urgent 
    },
  ]

  const recentTickets = await db 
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
    .where(ticketStatsCondition)
    .orderBy(desc(tickets.createdAt))
    .limit(5)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
              Manage and track tickets.
          </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border p-5"
          >
            <p className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </p>

            <p className="mt-2 text-2xl font-semibold">
              {stat.value}
            </p>
          </div>

        ))}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Tickets by Priority</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {priorities.map((priority) => (
            <div
              key={priority.label}
              className="rounded-lg border p-5"
            >
              <p className="text-sm font-medium text-muted-foreground">
                {priority.label}
              </p>

              <p className="mt-2 text-2xl font-semibold">
                {priority.value}
              </p>
            </div>

          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent Tickets</h2>

          <Link 
            href="/tickets"
            className="self-start sm:self-end w-fit group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
        >
            View All
        </Link>
        </div>

          {recentTickets.length === 0 ? (
            <p className="text-muted-foreground">No tickets found.</p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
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
                  {recentTickets.map((ticket) => (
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
                      </div>
                    </TableCell>

                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
      </div>
    </div>
  )
}