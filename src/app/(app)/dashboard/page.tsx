import { auth } from "@/auth"
import { canManageUsers } from "@/lib/permissions"
import { redirect } from "next/navigation"

export default async function Dashboard() {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  const role = session.user.role

  return (
    <section>
      <h1 className="text-2xl font-semibold">Welcome, {session.user.name}</h1>

      {canManageUsers(role) && (
        <p className="text-sm text-muted-foreground">Can manage users</p>
      )}
    </section>
  )
}