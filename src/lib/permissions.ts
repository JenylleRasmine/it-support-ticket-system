import type { UserRole } from "@/db/schema"

export function canManageUsers(role: UserRole) {
  return role === "admin"
}

export function canManageCategories(role: UserRole) {
  return role === "admin"
}

export function canAssignOtherAgents(role: UserRole) {
  return role === "admin"
}

export function canManageRequesters(role: UserRole) {
  return role === "admin"
}

export function canViewAllTickets(role: UserRole) {
  return role === "admin"
}

export function canEditTicket(
  role: UserRole,
  assignedAgentId: string | null,
  userId: string
) {
  return role === "admin" || assignedAgentId === userId;
}