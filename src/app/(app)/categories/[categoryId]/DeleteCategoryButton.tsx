"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { deleteCategory } from "./actions"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import { Trash2 } from "lucide-react"

interface DeleteCategoryButtonProps {
    categoryId: string
    categoryName: string
    compact?: boolean
}

export default function DeleteCategoryButton({
    categoryId,
    categoryName,
    compact= false,
}: DeleteCategoryButtonProps) {
    const router = useRouter()

    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleDelete() {
        setError(null)

        startTransition(async () => {
            try {
                const result = await deleteCategory(categoryId)

                if (result.success === false) {
                    setError(result.error)
                    return
                }

                router.push("/categories")

            } catch (error) {
                console.error("Failed to delete category:", error)
                setError("Something went wrong. Please try again.")
            }
        })
    }

    return (
        <AlertDialog>
            <AlertDialogTrigger
                render={
                    <Button
                        variant="destructive"
                        size={compact ? "icon" : "default"}
                        aria-label={`Delete category: ${categoryName}`}
                    />
                }
            >
                <Trash2 className="size-4" />
                {!compact && "Delete Category"}
            </AlertDialogTrigger>

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Delete Category?
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                        Are you sure you want to delete{" "}
                        <strong>{categoryName}</strong>?
                        This action cannot be undone. Tickets assigned
                        to this category will become Uncategorized.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}

                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>
                        Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={isPending}
                    >
                        {isPending ? "Deleting..." : "Delete Category"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
