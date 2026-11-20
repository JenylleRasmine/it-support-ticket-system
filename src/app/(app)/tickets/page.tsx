
import { auth } from "@/auth"
import { db } from "@/db"
import { tickets, requesters, categories, users } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { canViewAllTickets } from "@/lib/permissions"
import { ticketStatusOptions, ticketPriorityOptions } from "@/constants/tickets"
import {getStatusColor, getPriorityColor} from "@/lib/ticket-styles"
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


// Format for ticket date display
function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

export default async function Tickets({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>
}) {
  const session = await auth()

  if (!session) {
    return null
  }

  const { filter } = await searchParams

  const canViewAll = canViewAllTickets(session.user.role)

  const ticketList = await db
    .select({
      id: tickets.id,
      title: tickets.title,
      status: tickets.status,
      priority: tickets.priority,
      requesterName: requesters.name,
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
    .innerJoin(
      categories,
      eq(tickets.categoryId, categories.id)
    )
    .where(
      canViewAll && filter !== "assigned"
        ? undefined
        : eq(tickets.assignedAgentId, session.user.id)
    )
    .orderBy(desc(tickets.createdAt))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Tickets</h1>
        <p className="text-sm text-muted-foreground">
          Manage and track support requests.
        </p>
      </div>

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
              </TableRow>
            </TableHeader>

            <TableBody>
              {ticketList.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">
                    <Link href={` /tickets/${ticket.id}`}>
                      {ticket.title}
                    </Link>
                  </TableCell>

                  <TableCell>{ticket.requesterName}</TableCell>

                  <TableCell>{ticket.assigneeName}</TableCell>

                  <TableCell>{ticket.categoryName}</TableCell>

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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
