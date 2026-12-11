
import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { canManageRequesters } from "@/lib/permissions"
import { formatDate } from "@/lib/format"
import { db } from "@/db"
import { requesters } from "@/db/schema"
import { eq } from "drizzle-orm"

import Link from "next/link"
import { Pencil } from "lucide-react"

export default async function RequesterDetails({
    params,
}: {
    params: Promise<{ requesterId: string }>
}) {
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    if (!canManageRequesters(session.user.role)) {
        redirect("/dashboard")
    }

    const { requesterId } = await params

    const [requesterDetail] = await db
        .select({
            id: requesters.id,
            name: requesters.name,
            email: requesters.email,
            department: requesters.department,
            createdAt: requesters.createdAt,
            updatedAt: requesters.updatedAt,
        })
        .from(requesters)
        .where(eq(requesters.id, requesterId))
        .limit(1)

    if (!requesterDetail) {
        notFound()
    }

    return (
        <div className="flex w-full max-w-3xl flex-col gap-6">
            {/* Page Heading */}
            <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground">
                    Requester Details
                </p>

                <h1 className="text-2xl font-semibold">
                    {requesterDetail.name}
                </h1>

                <p className="text-sm text-muted-foreground break-all">
                    Requester ID: {requesterDetail.id}
                </p>
            </div>

            {/* User Information */}
            <div className="flex flex-col gap-5 rounded-xl border p-5">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Requester Information</h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Email
                        </p>
                        <p className="font-medium break-all">
                            {requesterDetail.email}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Department
                        </p>
                        <p className="font-medium">
                            {requesterDetail.department}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Created
                        </p>
                        <p className="font-medium">
                            {formatDate(requesterDetail.createdAt)}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Updated
                        </p>
                        <p className="font-medium">
                            {formatDate(requesterDetail.updatedAt)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Account Actions */}
            <div className="flex flex-col gap-3">
                <h2 className="font-semibold">Account Actions</h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Link
                        href={`/requesters/${requesterDetail.id}/edit`}
                        className="inline-flex h-8 items-center justify-center gap-1.5 group/button shrink-0 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-p"
                    >
                        <Pencil className="size-4" />
                        Edit Requester
                    </Link>

                </div>
            </div>

        </div>
    )
}
