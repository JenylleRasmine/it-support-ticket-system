import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

import ProfileEditForm from "./ProfileEditForm"

export default async function EditProfile() {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    const userId = session.user.id

    const [user] = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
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
                <h1 className="text-2xl font-semibold">Edit Profile</h1>
                <p className="text-sm text-muted-foreground">
                    Update your account.
                </p>
            </div>
            <ProfileEditForm user={user}/>
        </div>
    )
}