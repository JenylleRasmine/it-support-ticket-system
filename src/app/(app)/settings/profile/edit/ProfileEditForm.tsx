"use client"

import { Controller, useForm } from "react-hook-form"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { updateProfileSchema, type UpdateProfileSchema } from "./schema"
import { updateProfile, type UpdatedProfile} from "./actions"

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

interface ProfileEditFormProps {
    user: {
        name: string
        email: string
    }
}

export default function ProfileEditForm({user}: ProfileEditFormProps) {
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [updatedProfile, setUpdatedProfile] = useState<UpdatedProfile| null>(null)

    const router = useRouter()

    const form = useForm<UpdateProfileSchema>({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: {
            name: user.name,
            email: user.email,
        },
    })

    const isSubmitting = form.formState.isSubmitting

    async function onSubmit(data: UpdateProfileSchema) {
        setError(null)
        setSuccess(null)
        setUpdatedProfile(null)

        try {
            const result = await updateProfile(data)

            if (result.success === false) {
                setError(result.error)
                return
            }

            setUpdatedProfile(result.user)
            setSuccess("Profile updated successfully.")
            form.reset({
                name: result.user.name,
                email: result.user.email,
            })

            router.refresh()

        } catch (error) {
            console.error("Failed to update profile:", error)

            setError("Something went wrong. Please try again.")
        }
    }

    return (
        <form
            id="form-profile"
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
            {updatedProfile && (
                <Card className="my-5 max-w-xl">
                    <CardHeader>
                        <CardTitle>Profile Updated Successfully</CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-2">
                        <p>
                            <strong>Name:</strong> {updatedProfile.name}
                        </p>

                        <p>
                            <strong>Email:</strong> {updatedProfile.email}
                        </p>


                        <Link 
                            href={`/settings/profile`}
                            className="mt-3 self-start w-full group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
                        >
                            View Profile
                        </Link>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Account Details</CardTitle>
                </CardHeader>

                <CardContent>
                    <FieldGroup>
                        {/* Name */}
                        <Controller 
                            name="name"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-profile-name">
                                        Name
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-profile-name"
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
                                    <FieldLabel htmlFor="form-profile-email">
                                        Email
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-profile-email"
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

                    </FieldGroup>

                    {/* Button */}
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full mt-6 ${isSubmitting ? "cursor-not-allowed" : "cursor-pointer"}`}
                    >
                        {isSubmitting ? "Updating..." : "Update Profile"}
                    </Button>
                </CardContent>
            </Card>
        </form>
    )
}