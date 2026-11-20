import { Button } from "@/components/ui/button"

import { SearchIcon } from "lucide-react"

/*type SearchBarProps = {}*/

export default function SearchBar(/*{}: SearchBarProps*/) {
  return (
    <div className='flex flex-row items-center w-full'>
        <input 
        type="text"
        placeholder="Search"
        className="py-1 px-3 rounded-lg bg-accent"
        />
        <Button variant="ghost">
        <SearchIcon className="size-5" />
        </Button>
    </div>
  )
}