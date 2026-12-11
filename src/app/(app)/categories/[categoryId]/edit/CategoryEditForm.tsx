"use client"

import { Controller, useForm } from "react-hook-form"
import { useState } from "react"

import { updateCategorySchema, type UpdateCategorySchema } from "./schema"
import { updateCategory, type UpdatedCategory} from "./actions"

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
import { Textarea } from "@/components/ui/textarea"

import { zodResolver } from "@hookform/resolvers/zod"

import Link from "next/link"

interface CategoryEditFormProps {
    category: {
        id: string
        name: string
        description: string | null
    }
}

export default function CategoryEditForm({category}: CategoryEditFormProps) {
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [updatedCategory, setUpdatedCategory] = useState<UpdatedCategory| null>(null)

    const form = useForm<UpdateCategorySchema>({
        resolver: zodResolver(updateCategorySchema),
        defaultValues: {
            categoryId: category.id,
            name: category.name,
            description: category.description ?? "",
        },
    })

    const isSubmitting = form.formState.isSubmitting

    async function onSubmit(data: UpdateCategorySchema) {
        setError(null)
        setSuccess(null)
        setUpdatedCategory(null)

        try {
            const result = await updateCategory(data)

            if (result.success === false) {
                setError(result.error)
                return
            }

            setUpdatedCategory(result.category)
            setSuccess("Category updated successfully.")
            form.reset({
                categoryId: result.category.id,
                name: result.category.name,
                description: result.category.description ?? "",
            })

        } catch (error) {
            console.error("Failed to update category:", error)

            setError("Something went wrong. Please try again.")
        }
    }

    return (
        <form
            id="form-category"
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
            {updatedCategory && (
                <Card className="my-5 max-w-xl">
                    <CardHeader>
                        <CardTitle>Category Updated Successfully</CardTitle>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-2">
                        <p>
                            <strong>Name:</strong> {updatedCategory.name}
                        </p>

                        <p>
                            <strong>Description:</strong> {updatedCategory.description ?? "No description."}
                        </p>

                        <Link 
                            href={`/categories/${updatedCategory.id}`}
                            className="mt-3 self-start w-full group/button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-primary bg-clip-padding px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
                        >
                            View Category
                        </Link>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Category Details</CardTitle>
                </CardHeader>

                <CardContent>
                    <FieldGroup>
                        {/* Name */}
                        <Controller 
                            name="name"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-category-name">
                                        Name
                                    </FieldLabel>

                                    <Input 
                                        {...field}
                                        id="form-category-name"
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

                        {/* Description */}
                        <Controller 
                            name="description"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="form-category-description">
                                        Description
                                    </FieldLabel>

                                    <Textarea
                                        {...field}
                                        id="form-category-description"
                                        aria-invalid={fieldState.invalid}
                                        placeholder="Describe category..."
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
                        {isSubmitting ? "Updating..." : "Update Category"}
                    </Button>
                </CardContent>
            </Card>
        </form>
    )
}