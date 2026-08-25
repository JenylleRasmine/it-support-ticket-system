"use server"

import { signIn } from "@/auth";
import { AuthError } from "next-auth"
import { loginSchema, type LoginSchema } from "./schema"

export async function loginUser(data: LoginSchema){
    const result = loginSchema.safeParse(data);

    if (!result.success) {
        return {
            success: false,
            error: "Invalid email or password",
        }
    }

    const { email, password } = result.data

    try {
        await signIn("credentials", {
            email,
            password,
            redirectTo: "/dashboard",
        })
    } catch (error) {
    if (error instanceof AuthError) {
        switch (error.type) {
            case "CredentialsSignin":
            return {
                success: false,
                error: "Invalid email or password",
            }

            default:
            return {
                success: false,
                error: "Something went wrong. Please try again.",
            }
        }
    }

    throw error
    }
}

    
