ALTER TABLE "tickets" DROP CONSTRAINT "tickets_category_id_categories_id_fk";
--> statement-breakpoint
ALTER TABLE "tickets" ALTER COLUMN "category_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;