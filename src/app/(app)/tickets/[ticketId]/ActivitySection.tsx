"use client"

import { useState } from "react"

import { loadMoreActivities } from "./actions"

import { Button } from "@/components/ui/button"

type Activity = {
    id: string
    description: string
    createdAt: Date
    actorName: string | null
}

type ActivitySectionProps = {
    ticketId: string
    initialActivities: Activity[]
    initialHasMore: boolean
}

export default function ActivitySection({
    ticketId,
    initialActivities,
    initialHasMore,
}: ActivitySectionProps) {
    const [activities, setActivities] = useState(initialActivities)
    const [hasMore, setHasMore] = useState(initialHasMore)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleLoadMore() {
        const lastActivity = activities[activities.length - 1]

        if (!lastActivity) return

        setIsLoading(true)
        setError(null)

        try {
            const result = await loadMoreActivities({
                ticketId,
                cursorCreatedAt: lastActivity.createdAt,
                cursorId: lastActivity.id,
            })

            if (!result.success) {
                setError(result.error)
                return
            }

            setActivities((prev) => [...prev, ...result.activities])
            setHasMore(result.hasMore)
        } catch {
            setError("Failed to load more activities.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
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

            {hasMore && (
                <div className="mt-4 flex flex-col items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleLoadMore}
                        disabled={isLoading}
                    >
                        {isLoading ? "Loading..." : "Load More Activity"}
                    </Button>

                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                </div>
            )}
        </div>
    )
}