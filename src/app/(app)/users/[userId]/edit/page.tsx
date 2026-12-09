import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { canManageUsers } from "@/lib/permissions"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

import UserEditForm from "./UserEditForm"

export default async function EditUser({
    params,
} : {
    params: Promise<{ userId: string}>
}) {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    if(!canManageUsers(session.user.role)){
        redirect("/dashboard")
    }

    const { userId } = await params

    const [user] = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            createdAt: users.createdAt,
            isActive: users.isActive
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
    
    if(!user){
        notFound()
    }

    return (
        <div className="flex flex-col gap-6 max-w-lg">
            <div>
                <h1 className="text-2xl font-semibold">Edit Account</h1>
                <p className="text-sm text-muted-foreground">
                    Update and edit user account.
                </p>
            </div>
            <UserEditForm user={user}/>
        </div>
    )
}