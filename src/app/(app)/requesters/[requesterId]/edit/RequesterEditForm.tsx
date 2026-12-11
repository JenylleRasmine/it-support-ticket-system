"use client"

import { Controller, useForm } from "react-hook-form"
import { useState } from "react"

import { updateRequesterSchema, type UpdateRequesterSchema } from "./schema"
import { updateRequester, type UpdatedRequester} from "./actions"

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

import { zodResolver } from "@hookform/resolvers/zod"

import Link from "next/link"

interface RequesterEditFormProps {
    requester: {
        id: string
        name: string
        email: string
        department: string
    }
}

export default function RequesterEditForm({requester}: RequesterEditFormProps) {
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [updatedRequester, setUpdatedRequester] = useState<UpdatedRequester| null>(null)

    const form = useForm<UpdateRequesterSchema>({
        resolver: zodResolver(updateRequesterSchema),
        defaultValues: {
            requesterId: requester.id,
            name: requester.name,
            email: requester.email,
            department: requester.department,
        },
    })

    const isSubmitting = form.formState.isSubmitting

    async function onSubmit(data: UpdateRequesterSchema) {
        setError(null)
        setSuccess(null)
        setUpdatedRequester(null)

        try {
            const result = await updateRequester(data)

            if (result.success === false) {
                setError(result.error)
                return
            }

            setUpdatedRequester(result.requester)
            setSuccess("Requester updated successfully.")
            form.reset({
                requesterId: result.requester.id,
                name: result.requester.name,
                email: result.requester.email,
                department: result.requester.department,
            })

        } catch (error) {
            console.error("Failed to update requester:", error)

            setError("Something went wrong. Please try again.")
        }
    }

    return (
        <form
            id="form-requester"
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
            {updatedRequester && (
                <Card className="my-5 max-w-xl">
                    <CardHeader>
                        <CardTitle>Requester Updated Successfully</CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-2">
                        <p>
                            <strong>Name:</strong> {updatedRequester.name}
                        </p>

                        <p>
                            <strong>Email:</strong> {updatedRequester.email}
                        </p>

                        <p>
                            <strong>Department:</strong> {updatedRequester.department}
                        </p>

                        <Link 
                            href={`/requesters/${updatedRequester.id}`}
                            className="mt-3 self-start w-full group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
                        >
                            View Requester
                        </Link>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Requester Details</CardTitle>
                </CardHeader>

                <CardContent>
                    <FieldGroup>
                        {/* Name */}
                        <Controller 
                            name="name"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-requester-name">
                                        Name
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-requester-name"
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
                                    <FieldLabel htmlFor="form-requester-email">
                                        Email
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-requester-email"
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

                        {/* Department */}
                        <Controller 
                            name="department"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-requester-department">
                                        Department
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-requester-department"
                                        type="text"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Enter department"
                                    />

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
                        {isSubmitting ? "Updating..." : "Update Requester"}
                    </Button>
                </CardContent>
            </Card>
        </form>
    )
}