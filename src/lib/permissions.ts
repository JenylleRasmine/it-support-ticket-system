import type { UserRole } from "@/db/schema"

export function canViewAllTickets(role: UserRole) {
  return role === "agent" || role === "admin"
}

export function canManageUsers(role: UserRole) {
  return role === "admin"
}

export function canManageCategories(role: UserRole) {
  return role === "admin"
}

export function canUpdateTicket(role: UserRole) {
  return role === "agent" || role === "admin"
}