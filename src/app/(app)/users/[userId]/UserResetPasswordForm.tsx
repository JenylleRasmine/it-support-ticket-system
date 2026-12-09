"use client"

import { useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff } from "lucide-react"

import { resetPasswordSchema, type ResetPasswordSchema, } from "./schema"

import { resetUserPassword } from "./actions"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"

interface UserResetPasswordFormProps {
    userId: string
}

export default function UserResetPasswordForm({
    userId,
}: UserResetPasswordFormProps) {
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const form = useForm<ResetPasswordSchema>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            userId,
            password: "",
            confirmPassword: "",
        },
    })

    const isSubmitting = form.formState.isSubmitting

    async function onSubmit(data: ResetPasswordSchema) {
        setError(null)
        setSuccess(null)

        try {
            const result = await resetUserPassword(data)

            if (!result.success) {
                setError(result.error)
                return
            }

            setSuccess("Password has been reset successfully.")

            form.reset({
                userId,
                password: "",
                confirmPassword: "",
            })

            setShowPassword(false)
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
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="reset-password">
                                New Password
                            </FieldLabel>

                            <div className="relative">
                                <Input
                                    {...field}
                                    id="reset-password"
                                    type={showPassword ? "text" : "password"}
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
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
                            <FieldLabel htmlFor="reset-confirm-password">
                                Confirm New Password
                            </FieldLabel>

                            <div className="relative">
                                <Input
                                    {...field}
                                    id="reset-confirm-password"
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
                {isSubmitting ? "Resetting Password..." : "Reset Password"}
            </Button>
        </form>
    )
}
