"use client"

import { useDebounce } from "@/hooks/useDebounce"

import { useState, useEffect } from "react"

import { Input } from "@/components/ui/input"

import { SearchIcon } from "lucide-react"

import Link from "next/link"

interface UserSuggestion {
    id: string
    name: string
    email: string
}

export default function UserSearch({
    initialQuery = "",
    currentUserId,
}: {
    initialQuery?: string
    currentUserId: string
}) {
    const [query, setQuery] = useState(initialQuery)
    const debouncedQuery = useDebounce(query, 300)
    const [suggestions, setSuggestions] = useState<UserSuggestion[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [suggestionsQuery, setSuggestionsQuery] = useState("")
    const [hasTyped, setHasTyped] = useState(false)

    useEffect(() => {
        const controller = new AbortController()

        async function searchUser() {
            if (!debouncedQuery.trim()) {
                setSuggestions([])
                setSuggestionsQuery("")
                setIsLoading(false)
                return
            }

            setIsLoading(true)
            setSuggestions([])

            try {
                const response = await fetch(
                    `/api/users/search?q=${encodeURIComponent(debouncedQuery)}`,
                    { signal: controller.signal }
                )

                if (!response.ok) {
                    throw new Error("Failed to fetch user suggestions")
                }

                const data: UserSuggestion[] = await response.json()

                setSuggestions(data)
                setSuggestionsQuery(debouncedQuery.trim())
            } catch (error) {
                if (error instanceof Error && error.name === "AbortError") {
                    return
                }

                console.error("Failed to search user:", error)
            } finally {
                setIsLoading(false)
            }
        }

        searchUser()

        return () => {
            controller.abort()
        }

    }, [debouncedQuery])

    return (
        <div className="relative">
            <SearchIcon className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input 
                type="search"
                name="q"
                autoComplete="off"
                placeholder="Search users..."
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value)
                    setHasTyped(true)
                }}
                className="w-full min-w-0 pl-9"
            />

            {hasTyped && query.trim() && query.trim() === suggestionsQuery && (
                <div className="absolute z-50 mt-1 w-full rounded-md border bg-background shadow-md">
                    {isLoading ? (
                        <p className="px-4 py-2 text-sm text-muted-foreground">
                            Searching...
                        </p>
                    ) : suggestions.length > 0 ? (
                        <div className="py-1">
                            {suggestions.map((user) => (
                                <Link
                                    key={user.id}
                                    href={`/users/${user.id}`}
                                    className="block px-4 py-2 hover:bg-accent"
                                >
                                    <p className="font-medium">
                                        {user.name}
                                        {user.id === currentUserId && (
                                            <span className="ml-2 text-xs text-muted-foreground font-normal">
                                                (Me)
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {user.email}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="px-4 py-2 text-sm text-muted-foreground">
                            No matching users found.
                        </p>
                    )}
                </div>
            )}
        </div>
    )
}