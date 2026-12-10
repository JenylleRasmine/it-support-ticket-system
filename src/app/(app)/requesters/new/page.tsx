import { auth } from "@/auth"
import { redirect } from "next/navigation"

import RequesterForm from "./RequesterForm"

export default async function NewRequester() {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Add Requester</h1>
                <p className="text-sm text-muted-foreground">
                    Add a new requester.
                </p>
            </div>

            <div className="max-w-xl">
                <RequesterForm role={session.user.role}/>
            </div>
        </div>
    )
}