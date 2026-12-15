"use client"

import { useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff } from "lucide-react"

import { changePasswordSchema, type ChangePasswordSchema, } from "./schema"

import { changePassword } from "./actions"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"

export default function ChangePasswordForm() {
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [showCurrentPassword, setShowCurrentPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const form = useForm<ChangePasswordSchema>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    })

    const isSubmitting = form.formState.isSubmitting

    async function onSubmit(data: ChangePasswordSchema) {
        setError(null)
        setSuccess(null)

        try {
            const result = await changePassword(data)

            if (!result.success) {
                setError(result.error)
                return
            }

            setSuccess("Password changed successfully.")

            form.reset({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            })

            setShowCurrentPassword(false)
            setShowNewPassword(false)
            setShowConfirmPassword(false)
        } catch {
            setError("Something went wrong. Please try again.")
        }
    }

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
        >
            <FieldGroup>
                {error && (
                    <p className="text-sm text-destructive">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="text-sm text-green-600">
                        {success}
                    </p>
                )}

                <Controller
                    name="currentPassword"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="change-current-password">
                                Current Password
                            </FieldLabel>

                            <div className="relative">
                                <Input
                                    {...field}
                                    id="change-current-password"
                                    type={showCurrentPassword ? "text" : "password"}
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Enter current password"
                                    autoComplete="current-password"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                                >
                                    {showCurrentPassword ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </button>
                            </div>

                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                <Controller
                    name="newPassword"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="change-new-password">
                                New Password
                            </FieldLabel>

                            <div className="relative">
                                <Input
                                    {...field}
                                    id="change-new-password"
                                    type={showNewPassword ? "text" : "password"}
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                                >
                                    {showNewPassword ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </button>
                            </div>

                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                <Controller
                    name="confirmPassword"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="change-confirm-password">
                                Confirm New Password
                            </FieldLabel>

                            <div className="relative">
                                <Input
                                    {...field}
                                    id="change-confirm-password"
                                    type={showConfirmPassword ? "text" : "password"}
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </button>
                            </div>

                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />
            </FieldGroup>

            <Button 
                className={isSubmitting ? "cursor-not-allowed" : "cursor-pointer"}
                type="submit" 
                disabled={isSubmitting}
            >
                {isSubmitting ? "Changing Password..." : "Change Password"}
            </Button>
        </form>
    )
}
