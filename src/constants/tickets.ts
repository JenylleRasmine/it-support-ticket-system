import type { TicketStatus, TicketPriority } from "@/db/schema"

export const ticketStatusOptions : Record<TicketStatus, {label: string,}> = {
    open : {label: "Open"},
    in_progress : {label: "In Progress"},
    resolved : {label: "Resolved"},
    closed : {label: "Closed"},
}

export const ticketStatuses: TicketStatus[] = [
  "open",
  "in_progress",
  "resolved",
  "closed",
]

export const ticketPriorityOptions: Record<
    TicketPriority,
    {
        label: string
        description: string
    }
    > = {
    urgent: {
        label: "Urgent",
        description: "Critical issue, immediate action required",
    },
    high: {
        label: "High",
        description: "Important, needs attention soon",
    },
    medium: {
        label: "Medium",
        description: "Normal priority, standard SLA",
    },
    low: {
        label: "Low",
        description: "Minor issue, no rush",
    },
}

export const ticketPriorities: TicketPriority[] = [
  "urgent",
  "high",
  "medium",
  "low",
]