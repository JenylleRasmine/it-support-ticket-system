import { auth } from "@/auth"



export default async function Users() {
    const session = await auth()

    if(!session){
        return null
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Users</h1>
                <p className="text-sm text-muted-foreground">
                    Manage and track users.
                </p>
            </div>
        </div>
    )
}