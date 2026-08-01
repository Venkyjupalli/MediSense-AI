import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const healthTipsTable = pgTable("health_tips", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url"),
  readTime: integer("read_time").notNull().default(3),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertHealthTipSchema = createInsertSchema(healthTipsTable).omit({ id: true, createdAt: true });
export type InsertHealthTip = z.infer<typeof insertHealthTipSchema>;
export type HealthTip = typeof healthTipsTable.$inferSelect;
