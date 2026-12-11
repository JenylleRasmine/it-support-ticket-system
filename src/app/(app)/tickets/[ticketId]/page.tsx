import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { db } from "@/db"
import { tickets, requesters, categories, users, ticketActivity } from "@/db/schema"
import { eq, and, desc } from "drizzle-orm"
import { canViewAllTickets } from "@/lib/permissions"
import StatusUpdateForm from "./StatusUpdateForm"
import TicketArchiveButton from "./TicketArchiveButton"
import { ticketStatusOptions, ticketPriorityOptions } from "@/constants/tickets"
import {getStatusColor, getPriorityColor, getArchiveColor} from "@/lib/ticket-styles"

import { Badge } from "@/components/ui/badge"

import Link from "next/link"

import { Pencil } from "lucide-react"

export default async function TicketDetails({
  params,
}: {
  params: Promise<{ ticketId: string }>
}) {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  const { ticketId } = await params

  const [ticketDetail] = await db 
    .select({
        id: tickets.id,
        title: tickets.title,
        description: tickets.description,
        status: tickets.status,
        priority: tickets.priority,
        requesterName: requesters.name,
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
    .where(
      canViewAllTickets(session.user.role)
        ? eq(tickets.id, ticketId)
        : and(
            eq(tickets.id, ticketId),
            eq(tickets.assignedAgentId, session.user.id)
        )
    )
    .limit(1)

    if (!ticketDetail) {
        notFound()
    }

    const activities = await db
        .select({
            id: ticketActivity.id,
            description: ticketActivity.description,
            createdAt: ticketActivity.createdAt,
            actorName: users.name,
        })
        .from(ticketActivity)
        .leftJoin(
            users,
            eq(ticketActivity.actorId, users.id)
        )
        .where(
            eq(ticketActivity.ticketId, ticketId)
        )
        .orderBy(desc(ticketActivity.createdAt))

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                {/* Page Heading */}
                <div className="flex flex-col gap-1">
                    <p className="text-sm text-muted-foreground">
                        Ticket Details
                    </p>

                    <h1 className="text-2xl font-semibold">
                        {ticketDetail.title}
                    </h1>

                    <p className="text-sm text-muted-foreground break-all">
                        Ticket ID: {ticketDetail.id}
                    </p>
                </div>

                {/* Ticket Badge */}
                <div className="flex items-end gap-2">
                    <Badge
                        variant="outline"
                        className={getStatusColor(ticketDetail.status)}
                    >
                        {ticketStatusOptions[ticketDetail.status].label}
                    </Badge>

                    <Badge
                        variant="outline"
                        className={getPriorityColor(ticketDetail.priority)}
                    >
                        {ticketPriorityOptions[ticketDetail.priority].label}
                    </Badge>

                    {ticketDetail.isArchived && (
                        <Badge variant="outline" className={getArchiveColor()}>
                            Archived
                        </Badge>
                    )}
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Requester</p>
                    <p className="font-semibold">{ticketDetail.requesterName}</p>
                </div>
                <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Assignee</p>
                    <p className="font-semibold">{ticketDetail.assigneeName}</p>
                </div>
                <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Category</p>
                    <p className="font-semibold">{ticketDetail.categoryName ?? "Uncategorized"}</p>
                </div>
            </div>

            <div className="rounded-lg border p-4">
                <h2 className="mb-2 font-semibold">Description</h2>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {ticketDetail.description}
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {!ticketDetail.isArchived && (
                    <StatusUpdateForm
                        ticketId={ticketDetail.id}
                        currentStatus={ticketDetail.status}
                    />
                )}

                <div className="rounded-lg border p-4">
                    <p className="font-semibold">Update Ticket</p>
                    <p className="text-sm text-muted-foreground">
                        Change current ticket information
                    </p>
                    <Link
                        href={`/tickets/${ticketDetail.id}/edit`}
                        className="mt-3 w-full group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-p"
                    >
                        <Pencil className="size-4" />
                        Update Ticket
                    </Link>
                </div>

                {(ticketDetail.isArchived ||
                    ticketDetail.status === "resolved" ||
                    ticketDetail.status === "closed") && (
                    <div className="rounded-lg border p-4">
                        <p className="font-semibold">Archive Ticket</p>
                        <p className="text-sm text-muted-foreground">
                            {ticketDetail.isArchived
                                ? "Restore this ticket to the active ticket list."
                                : "Move this completed ticket to the archive."}
                        </p>

                        <div className="mt-3">
                            <TicketArchiveButton
                                ticketId={ticketDetail.id}
                                isArchived={ticketDetail.isArchived}
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className="rounded-lg border p-4">
                <h2 className="mb-4 font-semibold">Activity History</h2>

                {activities.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No activities have been recorded yet.
                    </p>
                ) : (
                    <div className="ml-1 border-l pl-6">
                        {activities.map((activity) => (
                            <div
                                key={activity.id}
                                className="relative pb-6 last:pb-0"
                            >
                                <span className="absolute -left-7.75 top-1 size-3 rounded-full border-2 border-primary bg-background" />

                                <p className="text-sm font-medium">
                                    {activity.description}
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {activity.actorName ?? "Unknown user"}
                                    {" · "}
                                    {activity.createdAt.toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
