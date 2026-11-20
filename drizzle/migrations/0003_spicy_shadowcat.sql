ALTER TYPE "public"."activity_type" ADD VALUE 'title_changed';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE 'description_changed';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE 'category_changed';--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE 'requester_changed';--> statement-breakpoint
ALTER TABLE "tickets" DROP CONSTRAINT "tickets_assigned_agent_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "tickets" ALTER COLUMN "assigned_agent_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_assigned_agent_id_users_id_fk" FOREIGN KEY ("assigned_agent_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;