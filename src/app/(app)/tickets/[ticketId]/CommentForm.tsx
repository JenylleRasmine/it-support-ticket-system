"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

import { createComment } from "./actions"
import { createCommentSchema, type CreateCommentSchema } from "./schema"

type Comment = {
    id: string
    content: string
    createdAt: Date
    updatedAt: Date
    authorName: string
}

type CommentFormProps = {
    ticketId: string
    onCommentCreated: (comment: Comment) => void
}

export default function CommentForm({
    ticketId,
    onCommentCreated,
}: CommentFormProps) {
    const [serverError, setServerError] = useState<string | null>(null)

    const form = useForm<CreateCommentSchema>({
        resolver: zodResolver(createCommentSchema),
        defaultValues: {
            ticketId,
            content: "",
        },
    })

    async function onSubmit(data: CreateCommentSchema) {
        setServerError(null)

        const result = await createComment(data)

        if (!result.success) {
            setServerError(result.error)
            return
        }

        onCommentCreated(result.comment)

        form.reset({
            ticketId,
            content: "",
        })
    }

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-3"
        >
            <div className="flex flex-col gap-2">
                <Textarea
                    {...form.register("content")}
                    placeholder="Write a comment..."
                    rows={4}
                    disabled={form.formState.isSubmitting}
                />

                {form.formState.errors.content && (
                    <p className="text-sm text-destructive">
                        {form.formState.errors.content.message}
                    </p>
                )}

                {serverError && (
                    <p className="text-sm text-destructive">
                        {serverError}
                    </p>
                )}
            </div>

            <div className="flex justify-end">
                <Button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                >
                    {form.formState.isSubmitting
                        ? "Posting..."
                        : "Post Comment"}
                </Button>
            </div>
        </form>
    )
}
