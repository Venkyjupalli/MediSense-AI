-- Before applying: these tables never had foreign keys, so if any row's
-- user_id/doctor_id doesn't match an existing users/doctors row, adding
-- these constraints will fail. Check first with:
--
--   SELECT id, user_id FROM appointments WHERE user_id NOT IN (SELECT id FROM users);
--   SELECT id, doctor_id FROM appointments WHERE doctor_id NOT IN (SELECT id FROM doctors);
--   SELECT id, user_id FROM predictions WHERE user_id IS NOT NULL AND user_id NOT IN (SELECT id FROM users);
--   SELECT id, user_id FROM conversations WHERE user_id NOT IN (SELECT id FROM users);
--
-- If any of those return rows, decide whether to delete/reassign them before
-- running `pnpm --filter @workspace/db run push`.
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "predictions" ADD CONSTRAINT "predictions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;