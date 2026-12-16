"use client"

import { loginSchema, type LoginSchema } from "./schema"
import { loginUser } from "./actions"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { useState } from "react"

import { Button } from "@/components/ui/button" 
import { 
  Card, 
  CardHeader, 
  CardTitle,
  CardContent,
  CardFooter 
} from "@/components/ui/card"
import { 
  Field,
  FieldError,
  FieldGroup,
  FieldLabel 
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { Eye, EyeOff } from "lucide-react"

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const isSubmitting = form.formState.isSubmitting

  async function onSubmit(data: LoginSchema) {
    setError(null)

    const result = await loginUser(data)

    if(result?.error){
      setError(result.error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Login</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="form-login" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            {error && (
              <p className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-login-email">
                    Email
                  </FieldLabel>
                  <Input
                    {...field}
                    id="form-login-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="Email"
                    autoComplete="email"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-login-password">
                    Password
                  </FieldLabel>
                  
                  <div className="relative">
                      <Input
                          {...field}
                          id="form-login-password"
                          type={showPassword ? "text" : "password"}
                          aria-invalid={fieldState.invalid}
                          placeholder="Password"
                          autoComplete="current-password"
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
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field>
          <Button 
            type="submit" 
            form="form-login"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}