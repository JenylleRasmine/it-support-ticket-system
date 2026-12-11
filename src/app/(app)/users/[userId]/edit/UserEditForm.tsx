"use client"

import { Controller, useForm } from "react-hook-form"
import { useState } from "react"

import { updateUserSchema, type UpdateUserSchema } from "./schema"
import { userRoles, userRoleOptions } from "@/constants/users"
import { updateUser, type UpdatedUser } from "./actions"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { zodResolver } from "@hookform/resolvers/zod"

import Link from "next/link"
import { UserRole } from "@/db/schema"

interface UserEditFormProps {
    user: {
        id: string
        name: string
        email: string
        role: UserRole
    }
}

export default function UserEditForm({user}: UserEditFormProps) {
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [updatedUser, setUpdatedUser] = useState<UpdatedUser| null>(null)

    const form = useForm<UpdateUserSchema>({
        resolver: zodResolver(updateUserSchema),
        defaultValues: {
            userId: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    })

    const isSubmitting = form.formState.isSubmitting

    async function onSubmit(data: UpdateUserSchema) {
        setError(null)
        setSuccess(null)
        setUpdatedUser(null)

        try {
            const result = await updateUser(data)

            if (result.success === false) {
                setError(result.error)
                return
            }

            setUpdatedUser(result.user)
            setSuccess("User updated successfully.")
            form.reset({
                userId: result.user.id,
                name: result.user.name,
                email: result.user.email,
                role: result.user.role,
            })

        } catch (error) {
            console.error("Failed to update user:", error)

            setError("Something went wrong. Please try again.")
        }
    }

    return (
        <form
            id="form-user"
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
            {updatedUser && (
                <Card className="my-5 max-w-xl">
                    <CardHeader>
                        <CardTitle>User Updated Successfully</CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-2">
                        <p>
                            <strong>Name:</strong> {updatedUser.name}
                        </p>

                        <p>
                            <strong>Email:</strong> {updatedUser.email}
                        </p>

                        <p>
                            <strong>Role:</strong> {userRoleOptions[updatedUser.role].label}
                        </p>

                        <Link 
                            href={`/users/${updatedUser.id}`}
                            className="mt-3 self-start w-full group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
                        >
                            View User 
                        </Link>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>User Details</CardTitle>
                </CardHeader>

                <CardContent>
                    <FieldGroup>
                        {/* Name */}
                        <Controller 
                            name="name"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-user-name">
                                        Name
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-user-name"
                                        type="text"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Enter name"
                                    />

                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </Field>
                            )}
                        />

                        {/* Email */}
                        <Controller 
                            name="email"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-user-email">
                                        Email
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-user-email"
                                        type="email"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Enter email"
                                    />

                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </Field>
                            )}
                        />

                         {/* Role */}
                        <Controller 
                            name="role"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-user-role">
                                        Role
                                    </FieldLabel>

                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger
                                            id="form-user-role"
                                            aria-invalid={fieldState.invalid}
                                            className="w-full"
                                        >
                                            <SelectValue>
                                                {userRoleOptions[field.value].label}
                                            </SelectValue>
                                        </SelectTrigger>

                                        <SelectContent>
                                            {userRoles.map((userRole) => {
                                                const option = userRoleOptions[userRole]

                                                return(
                                                    <SelectItem key={userRole} value={userRole}>
                                                        {option.label}
                                                    </SelectItem>
                                                )
                                            })}
                                        </SelectContent>
                                    </Select>

                                    {fieldState.invalid && (
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    )}
                                </Field>
                            )}
                        />
                    </FieldGroup>

                    {/* Button */}
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full mt-6 ${isSubmitting ? "cursor-not-allowed" : "cursor-pointer"}`}
                    >
                        {isSubmitting ? "Updating..." : "Update User"}
                    </Button>
                </CardContent>
            </Card>
        </form>
    )
}