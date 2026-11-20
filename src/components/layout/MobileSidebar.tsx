import Sidebar from "./Sidebar"

import type { UserRole } from "@/db/schema"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"

import { Menu } from "lucide-react"

type Props = {
    role: UserRole
}

export default function MobileSidebar({role}: Props) {
  return (
    <div className="md:hidden">
      <Sheet>
        <SheetTrigger render={
          <Button variant="outline">
            <Menu className="size-5" />
          </Button>
        } />
        <SheetContent side="left" className="w-64 max-w-[85vw] data-[side=left]:w-64 p-0 gap-0">
          <Sidebar role={role} />
        </SheetContent>
      </Sheet>
    </div>
  )
}