import Link from "next/link"
import Logout from "./Logout"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { ChevronDown, CircleUserRound } from "lucide-react"

type UserMenuProps = {
    user: {
    name?: string | null
    email?: string | null
    role: "admin" | "agent"
  }
}

export default async function UserMenu({user}: UserMenuProps) {
    return(
        <DropdownMenu>
            <DropdownMenuTrigger className="flex flex-row items-center gap-1.5">
                <CircleUserRound className="size-5" />
                <ChevronDown className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-auto min-w-40">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="min-w-0">
                        <div className="truncate">{user.name}</div>
                        <div className="break all font-normal">{user.email}</div>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                
                <DropdownMenuSeparator />

                <DropdownMenuItem>
                    <Link href="/settings/profile" className="w-full">
                        Profile
                    </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <Logout />
            </DropdownMenuContent>
        </DropdownMenu>
    )
}