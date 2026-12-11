
import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { canManageUsers } from "@/lib/permissions"
import { userRoleOptions } from "@/constants/users"
import { formatDate } from "@/lib/format"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

import Link from "next/link"
import { Pencil, ShieldCheck, ChevronDown } from "lucide-react"

import UserAccountStatusButton from "./UserAccountStatusButton"
import UserResetPasswordForm from "./UserResetPasswordForm"

export default async function UserDetails({
    params,
}: {
    params: Promise<{ userId: string }>
}) {
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    if (!canManageUsers(session.user.role)) {
        redirect("/dashboard")
    }

    const { userId } = await params

    const [userDetail] = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            createdAt: users.createdAt,
            isActive: users.isActive,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)

    if (!userDetail) {
        notFound()
    }

    return (
        <div className="flex w-full max-w-3xl flex-col gap-6">
            {/* Page Heading */}
            <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground">
                    User Details
                </p>

                <h1 className="text-2xl font-semibold">
                    {userDetail.name}
                </h1>

                <p className="text-sm text-muted-foreground break-all">
                    User ID: {userDetail.id}
                </p>
            </div>

            {/* User Information */}
            <div className="flex flex-col gap-5 rounded-xl border p-5">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">User Information</h2>

                    <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                            userDetail.isActive
                                ? "bg-green-500/10 text-green-600"
                                : "bg-muted text-muted-foreground"
                        }`}
                    >
                        {userDetail.isActive ? "Active" : "Inactive"}
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Email
                        </p>
                        <p className="font-medium break-all">
                            {userDetail.email}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Role
                        </p>
                        <p className="font-medium">
                            {userRoleOptions[userDetail.role].label}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Created
                        </p>
                        <p className="font-medium">
                            {formatDate(userDetail.createdAt)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Account Actions */}
            <div className="flex flex-col gap-3">
                <h2 className="font-semibold">Account Actions</h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Link
                        href={`/users/${userDetail.id}/edit`}
                        className="inline-flex h-8 items-center justify-center gap-1.5 group/button shrink-0 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-p"
                    >
                        <Pencil className="size-4" />
                        Edit User
                    </Link>

                    <UserAccountStatusButton
                        userId={userDetail.id}
                        isActive={userDetail.isActive}
                    />
                </div>
            </div>

            {/* Security */}
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="size-5 text-muted-foreground" />
                    <h2 className="font-semibold">Security</h2>
                </div>

                <details className="group border-t pt-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                        <div className="flex flex-col gap-1">
                            <span className="font-medium">
                                Reset Password
                            </span>
                            <span className="text-sm text-muted-foreground">
                                Set a new password for this user account.
                            </span>
                        </div>

                        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>

                    <div className="pt-5">
                        <UserResetPasswordForm userId={userDetail.id} />
                    </div>
                </details>
            </div>
        </div>
    )
}
