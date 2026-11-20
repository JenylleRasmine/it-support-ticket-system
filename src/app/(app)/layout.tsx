import { auth } from "@/auth"
import { redirect } from "next/navigation"

import Header from "@/components/layout/Header"
import Sidebar from "@/components/layout/Sidebar"

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  return (
    <div className="flex flex-row min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r md:block">
          <Sidebar role={session.user.role}/>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
            <Header user={session.user}/>

            <main className="flex-1 mx-auto w-full px-4 py-6 sm:px-6 sm:py-8">
            {children}
            </main>
        </div>
    </div>
  )
}