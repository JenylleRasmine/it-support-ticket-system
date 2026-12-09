"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { deactivateUser, reactivateUser} from "./actions"

interface UserAccountStatusButtonProps {
    userId: string
    isActive: boolean
}

export default function UserAccountStatusButton({
    userId,
    isActive,
}: UserAccountStatusButtonProps) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    function handleAccountStatus() {
        setError(null)

        startTransition(async () => {
            const result = isActive
                ? await deactivateUser(userId)
                : await reactivateUser(userId)

            if (result.success) {
                router.refresh()
            } else {
                setError(result.error)
            }
        })
    }

    return (
        <div className="flex flex-col gap-2 w-full">
            <Button
                variant={isActive ? "destructive" : "default"}
                className={`${
                    !isActive
                        ? "bg-green-600/30 text-green-600 hover:bg-green-600/50"
                        : ""
                } ${isPending ? "cursor-not-allowed" : "cursor-pointer"}`}
                onClick={handleAccountStatus}
                disabled={isPending}
            >
                {isPending
                    ? "Please wait..."
                    : isActive
                        ? "Deactivate Account"
                        : "Reactivate Account"}
            </Button>

            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}
        </div>
    )
}
