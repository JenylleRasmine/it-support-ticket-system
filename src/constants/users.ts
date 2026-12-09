import type { UserRole } from "@/db/schema"

export const userRoleOptions: Record<UserRole, {label: string,}> = {
    admin : {label: "Admin"},
    agent: {label: "Agent"},
}

export const userRoles: UserRole[] = [
    "admin",
    "agent",
]