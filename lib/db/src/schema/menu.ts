import { pgTable, serial, jsonb, timestamp } from "drizzle-orm/pg-core";

export const menuStateTable = pgTable("menu_state", {
  id:        serial("id").primaryKey(),
  data:      jsonb("data").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
