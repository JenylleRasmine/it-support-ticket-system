"use client"

import { useState } from "react"

import { type UserRole } from "@/db/schema"

import { userRoleOptions, userRoles } from "@/constants/users"

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface UserFiltersProps {
    initialRole?: string
    initialStatus?: string
}

type UserStatus = "active" | "inactive" | "all"

export default function UserFilters({
    initialRole,
    initialStatus = "active",
} : UserFiltersProps) {
    const selectedRole = userRoles.find(
        (userRole) => userRole === initialRole
    )

    const [role, setRole] = useState<UserRole | "all">(selectedRole ?? "all")

    const selectedStatus: UserStatus =
        initialStatus === "inactive" || initialStatus === "all"
            ? initialStatus
            : "active"
    
    const [status, setStatus] = useState<UserStatus>(selectedStatus)

    return (
        <div className="flex flex-col sm:flex-row gap-3">
            {/* Role filter */}
            <Select
                name="role"
                value={role}
                onValueChange={(value: string | null) => 
                    setRole((value ?? "all") as UserRole | "all")
                }
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="All roles">
                        {role === "all"
                            ? "All roles"
                            : userRoleOptions[role].label}
                    </SelectValue>
                </SelectTrigger>

                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="all">
                            All statuses
                        </SelectItem>

                        {userRoles.map((role) => (
                            <SelectItem key={role} value={role}>
                                {userRoleOptions[role].label}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>

            {/* Account status filter */}
            <Select
                name="status"
                value={status}
                onValueChange={(value: string | null) =>
                    setStatus((value ?? "active") as UserStatus)
                }
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Active">
                        {status === "all"
                            ? "All statuses"
                            : status === "active"
                                ? "Active"
                                : "Inactive"}
                    </SelectValue>
                </SelectTrigger>

                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="all">All statuses</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
        </div>
    )
}