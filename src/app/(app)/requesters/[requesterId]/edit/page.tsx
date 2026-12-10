import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { canManageRequesters } from "@/lib/permissions"
import { db } from "@/db"
import { requesters } from "@/db/schema"
import { eq } from "drizzle-orm"

import RequesterEditForm from "./RequesterEditForm"

export default async function EditRequester({
    params,
} : {
    params: Promise<{ requesterId: string}>
}) {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    if(!canManageRequesters(session.user.role)){
        redirect("/dashboard")
    }

    const { requesterId } = await params

    const [requester] = await db
        .select({
            id: requesters.id,
            name: requesters.name,
            email: requesters.email,
            department: requesters.department,
        })
        .from(requesters)
        .where(eq(requesters.id, requesterId))
        .limit(1)
    
    if(!requester){
        notFound()
    }

    return (
        <div className="flex flex-col gap-6 max-w-lg">
            <div>
                <h1 className="text-2xl font-semibold">Edit Requester</h1>
                <p className="text-sm text-muted-foreground">
                    Update and edit requester account.
                </p>
            </div>
            <RequesterEditForm requester={requester}/>
        </div>
    )
}