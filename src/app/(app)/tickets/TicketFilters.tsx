"use client"

import { useState } from "react"

import { type TicketStatus, type TicketPriority} from "@/db/schema"

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import {
    ticketStatusOptions,
    ticketStatuses,
    ticketPriorityOptions,
    ticketPriorities
} from "@/constants/tickets"

interface TicketFiltersProps {
    initialStatus?: string
    initialPriority?: string
    initialCategory?: string
    categories: {
        id: string
        name: string
    }[]
    initialAssignee?: string
    assignees: {
        id: string
        name: string
    }[]
    showAssigneeFilter: boolean
    currentUserId: string
}

export default function TicketFilters({
    initialStatus = "",
    initialPriority = "",
    initialCategory = "",
    categories,
    initialAssignee = "",
    assignees,
    showAssigneeFilter,
    currentUserId,
}: TicketFiltersProps) {
    const selectedStatus = ticketStatuses.find(
        (ticketStatus) => ticketStatus === initialStatus
    )

    const [status, setStatus] = useState<TicketStatus | "all">(selectedStatus ?? "all")

    const selectedPriority = ticketPriorities.find(
        (ticketPriority) => ticketPriority === initialPriority
    )

    const [priority, setPriority] = useState<TicketPriority | "all">(selectedPriority ?? "all")

    const selectedCategory = categories.find(
        (ticketCategory) => ticketCategory.id === initialCategory
    )

    const [category, setCategory] = useState<string>(
        initialCategory === "uncategorized"
            ? "uncategorized"
            : selectedCategory
                ? selectedCategory.id
                : "all"
    )

    const selectedAssignee = assignees.find(
        (ticketAssignee) => ticketAssignee.id === initialAssignee
    )

    const [assignee, setAssignee] = useState<string>(selectedAssignee ? selectedAssignee.id : "all")

    const currentAssignee = assignees.find(
        (ticketAssignee) => ticketAssignee.id === assignee
    )

    return (
        <div className="flex flex-col sm:flex-row gap-3">
            {/* Ticket Status */}
            <div className="w-full">
                <Select
                    name="status"
                    value={status}
                    onValueChange={(value: string | null) => 
                        setStatus((value ?? "all") as TicketStatus | "all")
                    }
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="All statuses">
                            {status === "all"
                                ? "All statuses"
                                : ticketStatusOptions[status].label}
                        </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="all">
                                All statuses
                            </SelectItem>

                            {ticketStatuses.map((status) => (
                                <SelectItem key={status} value={status}>
                                    {ticketStatusOptions[status].label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
            
            {/* Ticket Priority */}
            <div className="w-full">
                <Select
                    name="priority"
                    value={priority}
                    onValueChange={(value: string | null) =>
                        setPriority((value ?? "all") as TicketPriority | "all")
                    }
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="All priorities">
                            {priority === "all"
                                ? "All priorities"
                                : ticketPriorityOptions[priority].label}
                        </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="all">
                                All priorities
                            </SelectItem>

                            {ticketPriorities.map((ticketPriority) => (
                                <SelectItem key={ticketPriority} value={ticketPriority}>
                                    {ticketPriorityOptions[ticketPriority].label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            {/* Ticket Category */}
            <div className="w-full">
                <Select
                    name="category"
                    value={category}
                    onValueChange={(value: string | null) =>
                        setCategory(value ?? "all")
                    }
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="All categories">
                            {category === "all"
                                ? "All categories"
                                : category === "uncategorized"
                                    ? "Uncategorized"
                                    : categories.find(
                                        (ticketCategory) => ticketCategory.id === category
                                    )?.name}
                        </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="all">
                                All categories
                            </SelectItem>

                            <SelectItem value="uncategorized">
                                Uncategorized
                            </SelectItem>

                            {categories.map((ticketCategory) => (
                                <SelectItem
                                    key={ticketCategory.id}
                                    value={ticketCategory.id}
                                >
                                    {ticketCategory.name}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            {/* Ticket Assignee */}
            {showAssigneeFilter && (
                <div className="w-full">
                    <Select
                        name="assignee"
                        value={assignee}
                        onValueChange={(value: string | null) =>
                            setAssignee(value ?? "all")
                        }
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All assignees">
                                {assignee === "all"
                                    ? "All assignees"
                                    : currentAssignee?.id === currentUserId
                                        ? `${currentAssignee.name} (Me)`
                                        : currentAssignee?.name
                                }
                            </SelectValue>
                        </SelectTrigger>

                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="all">
                                    All assignees
                                </SelectItem>

                                {assignees.map((ticketAssignee) => (
                                    <SelectItem key={ticketAssignee.id} value={ticketAssignee.id}>
                                        {ticketAssignee.id === currentUserId 
                                            ? `${ticketAssignee.name} (Me)` 
                                            : ticketAssignee.name
                                        }
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
            )}
        </div>
    )
}