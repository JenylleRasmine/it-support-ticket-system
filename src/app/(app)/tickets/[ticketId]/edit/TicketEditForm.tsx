"use client"

import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { updateTicketSchema, type UpdateTicketSchema } from "./schema"
import { updateTicket, type UpdatedTicket } from "./actions"
import { useDebounce } from "@/hooks/useDebounce"
import { ticketPriorityOptions, ticketPriorities } from "@/constants/tickets"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Field,
    FieldContent,
    FieldTitle,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { SearchIcon } from "lucide-react"

import Link from "next/link"

interface TicketEditFormProps {
    ticket: {
        id: string
        title: string
        description: string
        requesterId: string
        categoryId: string | null
        priority: UpdateTicketSchema["priority"]
        assignedAgentId: string
    }

    categories: {
        id: string
        name: string
    }[]

    requesters: {
        id: string
        name: string
        email: string
        department: string
    }[]

    currentUser: {
        id: string
        name: string
        role: string
    }

    canAssignOtherUsers: boolean

    assignableUsers: {
        id: string
        name: string
        email: string
    }[]
}

export default function TicketEditForm({
    ticket,
    categories,
    requesters,
    currentUser,
    canAssignOtherUsers,
    assignableUsers
    }: TicketEditFormProps) {
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [requesterSearch, setRequesterSearch] = useState("")
    const [updatedTicket, setUpdatedTicket] = useState<UpdatedTicket| null>(null)

    const debouncedRequesterSearch = useDebounce(requesterSearch, 300)

    const normalizedSearch = debouncedRequesterSearch
        .trim()
        .toLowerCase()

    const filteredRequesters = normalizedSearch
        ? requesters.filter((requester) => {
            return (
            requester.name.toLowerCase().includes(normalizedSearch) ||
            requester.email.toLowerCase().includes(normalizedSearch) ||
            requester.department.toLowerCase().includes(normalizedSearch)
            )
        })
        : []

    const categoryItems = categories.map((category) => ({
        value: category.id,
        label: category.name,
    }))

    const assigneeItems = assignableUsers.map((user) => ({
        value: user.id,
        label:
            user.id === currentUser.id
            ? `${user.name} (Me)`
            : user.name,
    }))

    const form = useForm<UpdateTicketSchema>({
        resolver: zodResolver(updateTicketSchema),
        defaultValues: {
            ticketId: ticket.id,
            requesterId: ticket.requesterId,
            title: ticket.title,
            description: ticket.description,
            categoryId: ticket.categoryId,
            priority: ticket.priority,
            assignedAgentId: ticket.assignedAgentId,
        },
    })

    const isSubmitting = form.formState.isSubmitting

    const selectedRequesterId = useWatch({
        control: form.control,
        name: "requesterId"
    })

    const selectedRequester = requesters.find(
        (requester) => requester.id === selectedRequesterId
    )

    async function onSubmit(data: UpdateTicketSchema) {
        setError(null)
        setSuccess(null)
        setUpdatedTicket(null)

        try {
            const result = await updateTicket(data)

            if (result.success === false) {
                setError(result.error)
                return
            }

            setUpdatedTicket(result.ticket)
            setSuccess("Ticket updated successfully.")
            form.reset({
                ticketId: result.ticket.id,
                requesterId: result.ticket.requesterId,
                title: result.ticket.title,
                description: result.ticket.description,
                categoryId: result.ticket.categoryId,
                priority: result.ticket.priority,
                assignedAgentId: result.ticket.assignedAgentId,
            })              
            setRequesterSearch("")

        } catch (error) {
            console.error("Failed to submit ticket:", error)

            setError("Something went wrong. Please try again.")
        }
    }
    
    return (
        <form
            id="form-ticket"
            onSubmit={form.handleSubmit(onSubmit)}
        >
            {/* Failed form submission */}
            {error && (
                <div
                    role="alert"
                    className="mb-5 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                    {error}
                </div>
            )}

            {/* Success form submission */}
            {success && (
                <div
                    role="status"
                    className="rounded-md border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400"
                >
                    {success}
                </div>
            )}
            {updatedTicket && (
                <Card className="my-5 max-w-xl">
                    <CardHeader>
                        <CardTitle>Ticket Updated Successfully</CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-2">
                        <p>
                            <strong>Ticket ID:</strong> {updatedTicket.id}
                        </p>

                        <p>
                            <strong>Title:</strong> {updatedTicket.title}
                        </p>

                        <p>
                            <strong>Description:</strong> {updatedTicket.description}
                        </p>

                        <p>
                            <strong>Priority:</strong> {updatedTicket.priority}
                        </p>
                        <p>
                            <strong>Requester:</strong> {updatedTicket.requesterName}
                        </p>

                        <p>
                            <strong>Category:</strong> {updatedTicket.categoryName ?? "Uncategorized"}
                        </p>

                        <p>
                            <strong>Assigned Agent:</strong> {updatedTicket.assignedAgentName}
                        </p>

                        <Link 
                            href={`/tickets/${updatedTicket.id}`}
                            className="mt-3 self-start w-full group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
                        >
                            View Ticket  
                        </Link>
                    </CardContent>
                </Card>
            )}
            <div className="grid gap-5 lg:grid-cols-3">
                <div className="lg:col-span-2 flex flex-col gap-5">
                    {/* Requester */}
                    <Card className="overflow-visible">
                        <CardHeader>
                            <CardTitle>Requester</CardTitle>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-3">
                            <Controller
                                name="requesterId"
                                control={form.control}
                                render={({ fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="sr-only" htmlFor="form-ticket-requester">
                                        Requester
                                    </FieldLabel>

                                    <div className="relative">
                                    <SearchIcon className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                    <Input
                                        id="form-ticket-requester"
                                        type="text"
                                        placeholder="Search requester by name, email, or department"
                                        value={requesterSearch}
                                        onChange={(event) => {
                                            setRequesterSearch(event.target.value)

                                            form.setValue("requesterId", "", {
                                                shouldDirty: true,
                                                shouldValidate: false,
                                            })
                                        }}
                                        className="w-full min-w-0 pl-9"
                                    />

                                    {normalizedSearch &&
                                        filteredRequesters.length > 0 && (
                                        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-md border bg-popover shadow-md">
                                            {filteredRequesters.map((requester) => (
                                            <button
                                                key={requester.id}
                                                type="button"
                                                className="flex w-full flex-col items-start px-3 py-2 text-left hover:bg-accent"
                                                onClick={() => {
                                                form.setValue(
                                                    "requesterId",
                                                    requester.id,
                                                    {
                                                    shouldValidate: true,
                                                    shouldDirty: true,
                                                    shouldTouch: true,
                                                    }
                                                )

                                                setRequesterSearch("")
                                                }}
                                            >
                                                <span className="font-medium">
                                                {requester.name}
                                                </span>

                                                <span className="text-sm text-muted-foreground">
                                                {requester.email} ·{" "}
                                                {requester.department}
                                                </span>
                                            </button>
                                            ))}
                                        </div>
                                        )}

                                    {normalizedSearch &&
                                        filteredRequesters.length === 0 && (
                                        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-3 shadow-md">
                                            <p className="text-sm text-muted-foreground">
                                            No requesters found.
                                            </p>
                                        </div>
                                        )}
                                    </div>

                                    {selectedRequester && (
                                    <div className="rounded-md border p-3">
                                        <p className="font-medium">
                                        {selectedRequester.name}
                                        </p>

                                        <p className="text-sm text-muted-foreground">
                                        {selectedRequester.email}
                                        </p>

                                        <p className="text-sm text-muted-foreground">
                                        {selectedRequester.department}
                                        </p>
                                    </div>
                                    )}

                                    {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {/* Ticket Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Ticket Details</CardTitle>
                        </CardHeader>

                        <CardContent>
                            <FieldGroup>

                            {/* Title */}
                            <Controller
                                name="title"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-ticket-title">
                                    Subject
                                    </FieldLabel>

                                    <Input
                                    {...field}
                                    id="form-ticket-title"
                                    type="text"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Brief summary of the issue..."
                                    />

                                    {fieldState.invalid && (
                                    <FieldError
                                        errors={[fieldState.error]}
                                    />
                                    )}
                                </Field>
                                )}
                            />

                            {/* Description */}
                            <Controller
                                name="description"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-ticket-description">
                                    Description
                                    </FieldLabel>

                                    <Textarea
                                    {...field}
                                    id="form-ticket-description"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Describe the issue in detail..."
                                    />

                                    {fieldState.invalid && (
                                    <FieldError
                                        errors={[fieldState.error]}
                                    />
                                    )}
                                </Field>
                                )}
                            />

                            {/* Category */}
                            <Controller
                                name="categoryId"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="form-ticket-category">
                                            Category
                                        </FieldLabel>

                                        <Select
                                            items={[
                                                { value: "uncategorized", label: "Uncategorized" },
                                                ...categoryItems,
                                            ]}
                                            value={field.value ?? "uncategorized"}
                                            onValueChange={(value) =>
                                                field.onChange(
                                                    value === "uncategorized" ? null : value
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="form-ticket-category"
                                                aria-invalid={fieldState.invalid}
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Select a category" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="uncategorized">
                                                        Uncategorized
                                                    </SelectItem>

                                                    {categoryItems.map((category) => (
                                                        <SelectItem
                                                            key={category.value}
                                                            value={category.value}
                                                        >
                                                            {category.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>

                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />
                            </FieldGroup>
                        </CardContent>
                    </Card>
                </div>
                <div className="flex flex-col gap-5">
                    {/* Priority */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Priority</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Controller
                            name="priority"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="sr-only" htmlFor="form-ticket-priority">
                                        Priority
                                    </FieldLabel>
                                    <RadioGroup
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        className="grid gap-3 lg:grid-cols-2"
                                    >
                                        {ticketPriorities.map((priority) => {
                                        const option = ticketPriorityOptions[priority]
                                        const id = `priority-${priority}`

                                        return (
                                            <FieldLabel
                                            key={priority}
                                            htmlFor={id}
                                            className="cursor-pointer"
                                            >
                                            <Field orientation="horizontal">
                                                <FieldContent>
                                                <FieldTitle>
                                                    {option.label}
                                                </FieldTitle>

                                                <FieldDescription>
                                                    {option.description}
                                                </FieldDescription>
                                                </FieldContent>

                                                <RadioGroupItem
                                                value={priority}
                                                id={id}
                                                />
                                            </Field>
                                            </FieldLabel>
                                        )
                                        })}
                                    </RadioGroup>

                                    {fieldState.invalid && (
                                        <FieldError
                                        errors={[fieldState.error]}
                                        className="mt-3"
                                        />
                                    )}
                                </Field>
                            )}
                            />
                        </CardContent>
                    </Card>

                    {/* Assignee */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Assignee</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Controller
                            name="assignedAgentId"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="sr-only" htmlFor="form-ticket-assignee">
                                        Assignee
                                    </FieldLabel>

                                    {canAssignOtherUsers ? (
                                        <Select
                                            items={assigneeItems}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger
                                                id="form-ticket-assignee"
                                                aria-invalid={fieldState.invalid}
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Select an assignee" />
                                            </SelectTrigger>

                                            <SelectContent>
                                            <SelectGroup>
                                                {assigneeItems.map((user) => (
                                                    <SelectItem
                                                    key={user.value}
                                                    value={user.value}
                                                    >
                                                    {user.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                        </Select>
                                    ) : (
                                        <div className="rounded-md border px-3 py-2">
                                            <p className="font-medium">
                                                {currentUser.name}
                                            </p>

                                            <p className="text-sm text-muted-foreground">
                                                Assigned to me
                                            </p>
                                        </div>
                                    )} 

                                    {fieldState.invalid && (
                                        <FieldError
                                        errors={[fieldState.error]}
                                        className="mt-3"
                                        />
                                    )}
                                </Field>
                            )}
                            />
                        </CardContent>
                    </Card>

                    {/* Button */}
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full ${isSubmitting ? "cursor-not-allowed" : "cursor-pointer"}`}
                    >
                        {isSubmitting ? "Updating..." : "Update Ticket"}
                    </Button>
                </div>
            </div>
        </form>
    )
}