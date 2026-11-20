import { config } from "dotenv"

config({ path: ".env.local" })

import { db } from "./index";
import { users, categories, requesters } from "./schema";
import { hash } from "bcryptjs";


const defaultUsers = [
  {
    name: "System Administrator",
    email: "admin@example.com",
    password: "Password123!",
    role: "admin" as const,
  },
  {
    name: "Support Agent",
    email: "agent@example.com",
    password: "Password123!",
    role: "agent" as const,
  },
];

const defaultCategories = [
  {
    name: "Hardware",
    description: "Issues involving physical computer equipment and devices.",
  },
  {
    name: "Software",
    description: "Issues involving applications, operating systems, and updates.",
  },
  {
    name: "Network",
    description: "Issues involving internet access, Wi-Fi, and connectivity.",
  }, 
];

const defaultRequesters = [
  {
    name: "John Smith",
    email: "john.smith@example.com",
    department: "Finance",
  },
  {
    name: "Emily Davis",
    email: "emily.davis@example.com",
    department: "Human Resources",
  },
  {
    name: "Michael Brown",
    email: "michael.brown@example.com",
    department: "Marketing",
  }
]; 

async function main() {
    console.log("Seeding data...");

    for (const user of defaultUsers) {
        const passwordHash = await hash(user.password, 12);

        await db
        .insert(users)
        .values({
            name: user.name,
            email: user.email,
            passwordHash,
            role: user.role,
        })
        .onConflictDoNothing({
            target: users.email,
        });
    }

    for (const category of defaultCategories){
        await db
        .insert(categories)
        .values({
            name: category.name,
            description: category.description,
        })
        .onConflictDoNothing({
            target: categories.name,
        });
    }

    for (const requester of defaultRequesters){
        await db
        .insert(requesters)
        .values({
          name: requester.name,
          email: requester.email,
          department: requester.department,
        })
        .onConflictDoNothing({
          target: requesters.email
        });
    }

    console.log("Seeding complete.");
}

main()
    .catch((err) => {
        console.error("Failed to seed data", err);
        process.exitCode = 1;
    })