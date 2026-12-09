"use client"

import { type TicketStatus } from "@/db/schema"
import { ticketStatusOptions, ticketStatuses } from "@/constants/tickets"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { updateTicketStatus } from "./actions"

type StatusUpdateFormProps = {
    ticketId: string
    currentStatus: TicketStatus
}

export default function StatusUpdateForm({
    ticketId,
    currentStatus,
}: StatusUpdateFormProps) {
    const [status, setStatus] = useState<TicketStatus>(currentStatus)
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    const router = useRouter()

    function handleClick () {
        setError(null)

        startTransition(async () => {
            const result = await updateTicketStatus(ticketId, status)
            

            if(result.success){
                router.refresh()
            } else {
                setError(result.error)
            }
        })
    }

    return (
        <div className="flex flex-col gap-3 rounded-lg border p-4">
            <div>
                <h2 className="font-semibold">Update Ticket Status</h2>
                <p className="text-sm text-muted-foreground">
                    Change the current status of this ticket.
                </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                    <Select 
                        value={status}
                        onValueChange={(value) => setStatus(value as TicketStatus)}
                        disabled={isPending}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Status">
                                {ticketStatusOptions[status].label}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {ticketStatuses.map((ticketStatus) => {
                                const option = ticketStatusOptions[ticketStatus]

                                return(
                                    <SelectItem key={ticketStatus} value={ticketStatus}>
                                        {option.label}
                                    </SelectItem>
                                )
                            })}
                        </SelectContent>
                    </Select>
                </div>
        
                <Button 
                    className={isPending ? "cursor-not-allowed" : "cursor-pointer"}
                    disabled={isPending || status === currentStatus} 
                    onClick={handleClick}
                >
                    {isPending ? "Updating..." : "Update Status"}
                </Button>
            </div>

            {error && (
            <p className="text-sm text-red-500">
                {error}
            </p>
        )}
        </div>
    )
}