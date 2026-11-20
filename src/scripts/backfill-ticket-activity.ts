import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
    const { db } = await import("@/db");
    const { tickets, ticketActivity } = await import("@/db/schema");
    const { eq, and, notExists } = await import("drizzle-orm");

    const oldTickets = await db
        .select({
        id: tickets.id,
        createdAt: tickets.createdAt,
        createdByUserId: tickets.createdByUserId,
        })
        .from(tickets)
        .where(
        notExists(
            db
            .select()
            .from(ticketActivity)
            .where(
                and(
                eq(ticketActivity.ticketId, tickets.id),
                eq(ticketActivity.type, "ticket_created")
                )
            )
        )
        );

    console.log(`Found ${oldTickets.length} tickets to backfill.`);

    for (const ticket of oldTickets) {
        await db.insert(ticketActivity).values({
        ticketId: ticket.id,
        actorId: ticket.createdByUserId,
        type: "ticket_created",
        description: "Created this ticket",
        createdAt: ticket.createdAt,
        });
    }

    console.log("Ticket activity backfill completed.");
}

main().catch(console.error);