import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { db } from "@/db"
import { users } from "@/db/schema"

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const { handlers, signIn, signOut, auth } = NextAuth({

    providers: [
        Credentials({
            credentials: {
                email: {},
                password: {},
            },

            authorize: async (credentials) => {
                const parsedCredentials = loginSchema.safeParse(credentials)

                if (!parsedCredentials.success) {
                    return null
                }

                const { email, password } = parsedCredentials.data

                const user = await db.query.users.findFirst({
                    where: eq(users.email, email),
                })
                
                if (!user) {
                    return null
                }

                const passwordsMatch = await bcrypt.compare(
                    password,
                    user.passwordHash
                )

                if (!passwordsMatch) {
                    return null
                }

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                }
            },
        }),
    ],

    callbacks: {
        jwt({ token, user }) {
            if (user?.id) {
            token.id = user.id
            token.role = user.role
            }

            return token
        },

        session({ session, token }) {
            session.user.id = token.id
            session.user.role = token.role

            return session
        },
    },
})