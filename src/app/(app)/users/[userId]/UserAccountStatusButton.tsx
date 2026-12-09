"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { deactivateUser, reactivateUser} from "./action"

interface UserAccountStatusButtonProps {
    userId: string
    isActive: boolean
}

export default function UserAccountStatusButton({
    userId,
    isActive,
}: UserAccountStatusButtonProps) {
    const router = useRouter()
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleAccountStatus() {
        setIsPending(true)
        setError(null)

        try {
            const result = isActive
                ? await deactivateUser(userId)
                : await reactivateUser(userId)

            if (!result.success) {
                setError(result.error)
                return
            }

            router.refresh()
        } catch {
            setError("Something went wrong. Please try again.")
        } finally {
            setIsPending(false)
        }
    }

    return (
        <div className="flex flex-col gap-2 w-full">
            <Button
                variant={isActive ? "destructive" : "default"}
                className={!isActive ? "bg-green-600/30 text-green-600 hover:bg-green-600/50" : ""}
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
