import {
  LayoutDashboard,
  Ticket,
  UserRound,
  Plus,
  Inbox,
} from "lucide-react"

export const navMain= [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "All Tickets",
        href: "/tickets",
        icon: Ticket,
    },
    {
        label: "Assigned to Me",
        href: "/tickets?filter=assigned",
        icon: Inbox,
    },
    {
        label: "Create Ticket",
        href: "/tickets/new",
        icon: Plus,
    },
    {
        label: "Requesters",
        href: "/requesters",
        icon: UserRound,
    },
] as const