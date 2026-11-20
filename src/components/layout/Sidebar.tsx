import Link from "next/link"
import {
  Users,
  Tags,
} from "lucide-react"

import type { UserRole } from "@/db/schema"
import { navMain } from "@/constants/navMain"
import { canManageCategories, canManageUsers, canViewAllTickets } from "@/lib/permissions"

import { Separator } from "../ui/separator"

type SidebarProps = {
  role: UserRole
}

export default function Sidebar({ role }: SidebarProps) {
  return (
    <div className="w-64 border-r">
        <div className="p-4">
            <p className="font-semibold">IT Support</p>
        </div>
        <Separator />
        <nav className="flex flex-col gap-1 pt-8 px-2">
            <p className="px-3 pb text-xs font-medium text-muted-foreground">
                Main
            </p>
            {navMain
                .filter((item) => {
                    if (item.href === "/tickets") {
                    return canViewAllTickets(role)
                    }

                    return true
                })
                .map((item) => {
                    const Icon = item.icon

                return (
                <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                >
                    <Icon className="size-4" />
                    {item.label}
                </Link>
                )
            })}

            {(canManageUsers(role) || canManageCategories(role)) && (
            <div className="pt-4">
                <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
                Admin
                </p>

                {canManageUsers(role) && (
                <Link
                    href="/admin/users"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                >
                    <Users className="size-4" />
                    Users
                </Link>
                )}

                {canManageCategories(role) && (
                <Link
                    href="/admin/categories"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                >
                    <Tags className="size-4" />
                    Categories
                </Link>
                )}
            </div>
            )}
        </nav>
    </div>
  )
}