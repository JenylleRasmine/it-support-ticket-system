"use client"

import { useState } from "react"

import { loadMoreComments } from "./actions"
import CommentForm from "./CommentForm"

import { formatDate } from "@/lib/format"

import { Button } from "@/components/ui/button"

type Comment = {
    id: string
    content: string
    createdAt: Date
    updatedAt: Date
    authorName: string
}

type CommentsSectionProps = {
    ticketId: string
    initialComments: Comment[]
    initialHasMore: boolean
}

export default function CommentsSection({
    ticketId,
    initialComments,
    initialHasMore,
}: CommentsSectionProps) {
    const [comments, setComments] = useState(initialComments)
    const [hasMore, setHasMore] = useState(initialHasMore)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    function handleCommentCreated(newComment: Comment) {
        setComments((prev) => [newComment, ...prev])
    }

    async function handleLoadMore() {
        const lastComment = comments[comments.length - 1]

        if (!lastComment) return

        setIsLoading(true)
        setError(null)

        try {
            const result = await loadMoreComments({
                ticketId,
                cursorCreatedAt: lastComment.createdAt,
                cursorId: lastComment.id,
            })

            if (!result.success) {
                setError(result.error)
                return
            }

            setComments((prev) => [...prev, ...result.comments])
            setHasMore(result.hasMore)
        } catch {
            setError("Failed to load more comments.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">
                Comments
            </h2>

            <div className="max-w-xl">
                <CommentForm
                    ticketId={ticketId}
                    onCommentCreated={handleCommentCreated}
                />
            </div>

            {comments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No comments yet.
                </p>
            ) : (
                <div className="flex flex-col gap-4">
                    {comments.map((comment) => (
                        <div key={comment.id} className="rounded-lg border p-4">
                            <div className="flex items-center justify-between gap-2">
                                <p className="font-medium">
                                    {comment.authorName}
                                </p>

                                <p className="text-sm text-muted-foreground" >
                                    {formatDate(comment.createdAt)}
                                </p>
                            </div>

                            <p className="mt-2 whitespace-pre-wrap text-sm max-w-xl">
                                {comment.content}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {hasMore && (
                <div className="flex flex-col items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleLoadMore}
                        disabled={isLoading}
                    >
                        {isLoading ? "Loading..." : "Load More Comments"}
                    </Button>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-destructive"
                        >
                            {error}
                        </p>
                    )}
                </div>
            )}
        </div>
    )
}