ALTER TABLE "order_items" ADD COLUMN "variant" varchar(200);--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "options" jsonb DEFAULT '{"colors":[],"sizes":[]}'::jsonb NOT NULL;