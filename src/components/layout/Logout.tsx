import { signOut } from "@/auth"

import { DropdownMenuItem } from "@/components/ui/dropdown-menu"

export default function Logout() {
  return (
    <form
      className="w-full" 
      action={async () => {
        "use server"
        await signOut({ redirectTo: "/login" })
      }}
    >
      <DropdownMenuItem
        nativeButton
        render={<button type="submit" className="w-full" />}
      >
        Logout
      </DropdownMenuItem>
    </form>
  )
}