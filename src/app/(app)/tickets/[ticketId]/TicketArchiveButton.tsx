
"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { archiveTicket, restoreTicket } from "./actions"

import { Archive } from "lucide-react"

interface TicketArchiveButtonProps {
    ticketId: string
    isArchived: boolean
    compact?: boolean
}

export default function TicketArchiveButton({
    ticketId,
    isArchived,
    compact = false,
}: TicketArchiveButtonProps) {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleClick() {
        setError(null)

        startTransition(async () => {
            const result = isArchived
                ? await restoreTicket(ticketId)
                : await archiveTicket(ticketId)

            if (result.success) {
                router.refresh()
            } else {
                setError(result.error)
            }
        })
    }

    return (
        <div className="flex w-full flex-col gap-2">
            <Button
                className={isPending ? "cursor-not-allowed" : "cursor-pointer"}
                variant={isArchived ? "default" : "destructive"}
                onClick={handleClick}
                disabled={isPending}
                size={compact && !isArchived ? "icon" : "default"}
                aria-label={
                    isArchived
                        ? "Restore ticket"
                        : "Archive ticket"
                }
            >
                {isPending ? (
                    "Please wait..."
                ) : isArchived ? (
                    compact ? "Restore" : "Restore Ticket"
                ) : (
                    <>
                        <Archive className="size-4" />
                        {!compact && "Archive Ticket"}
                    </>
                )}
            </Button>

            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}
        </div>
    )
}
