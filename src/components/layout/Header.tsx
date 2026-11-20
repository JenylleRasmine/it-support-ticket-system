import UserMenu from "./UserMenu"
import { ThemeToggle } from "../theme/ThemeToggle"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

import { BellIcon } from "lucide-react"

import SearchBar from "./SearchBar"
import MobileSidebar from "./MobileSidebar"

import type { UserRole } from "@/db/schema"

type HeaderProps = {
  user: {
    name?: string | null
    email?: string | null
    role: UserRole
  }
}

export default function Header({ user }: HeaderProps) {
  return (
    <header className="mx-auto flex w-full items-center justify-between gap-3 px-3 py-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <MobileSidebar role={user.role} />

         <p className="font-semibold md:hidden">IT Support</p>

        <div className="hidden md:block">
          <SearchBar />
        </div>
      </div>

      <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Button variant="ghost">
          <BellIcon className="size-5" />
        </Button>

        <ThemeToggle />

        <Separator orientation="vertical" />

        <UserMenu user={user} />
      </nav>
    </header>
  )
}