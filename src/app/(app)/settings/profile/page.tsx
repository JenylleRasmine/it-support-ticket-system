
import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { formatDate } from "@/lib/format"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import { userRoleOptions } from "@/constants/users"
import ChangePasswordForm from "./ChangePasswordForm"
import Link from "next/link"
import { Pencil, ShieldCheck, ChevronDown } from "lucide-react"

export default async function Profile() {
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    const userId  = session.user.id

    const [userDetail] = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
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

                <h1 className="text-2xl font-semibold">
                    Profile
                </h1>

                <p className="text-sm text-muted-foreground break-all">
                    Your account settings.
                </p>
            </div>

            {/* User Information */}
            <div className="flex flex-col gap-5 rounded-xl border p-5">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Account Information</h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Name
                        </p>
                        <p className="font-medium break-all">
                            {userDetail.name}
                        </p>
                    </div>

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

                    <div className="flex flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            Updated
                        </p>
                        <p className="font-medium">
                            {formatDate(userDetail.updatedAt)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Account Actions */}
            <div className="flex flex-col gap-3">
                <h2 className="font-semibold">Account Actions</h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Link
                        href={`/settings/profile/edit`}
                        className="inline-flex h-8 items-center justify-center gap-1.5 group/button shrink-0 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-p"
                    >
                        <Pencil className="size-4" />
                        Edit Profile
                    </Link>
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
                                Change Password
                            </span>
                            <span className="text-sm text-muted-foreground">
                                Change your account password.
                            </span>
                        </div>

                        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>

                    <div className="pt-5">
                        <ChangePasswordForm />
                    </div>
                </details>
            </div>
        </div>
    )
}
