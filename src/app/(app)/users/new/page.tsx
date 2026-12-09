import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { canManageUsers } from "@/lib/permissions"
import UserForm from "./UserForm"

export default async function NewUser() {
    const session = await auth()

    if(!session){
        redirect("/login")
    }

    if (!canManageUsers(session.user.role)) {
        redirect("/dashboard")
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Add User</h1>
                <p className="text-sm text-muted-foreground">
                    Add a new user.
                </p>
            </div>

            <div className="max-w-xl">
                <UserForm />
            </div>
        </div>
    )
}