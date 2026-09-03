import { auth, signOut } from "@/auth"
import { redirect } from "next/navigation"
import { canViewAllTickets, canManageUsers } from "@/lib/permissions"

export default async function Dashboard() {
  const session = await auth()

  if (!session){
    redirect("/login")
  }

  const role = session.user.role

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Welcome, {session.user.name}</p>
      <p>Role: {session.user.role}</p>
      {canViewAllTickets(role) && <p>Can view all tickets</p>}
      {canManageUsers(role) && <p>Can manage users</p>}
      <form
        action={async () => {
          "use server"
          await signOut({ redirectTo: "/login" })
        }}
      >
        <button type="submit">Logout</button>
      </form>
    </main>
  )
}