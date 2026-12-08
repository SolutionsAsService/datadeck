ALTER TABLE "records" ADD COLUMN "owner_id" varchar(64);--> statement-breakpoint
CREATE INDEX "records_owner_idx" ON "records" USING btree ("owner_id");