import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const categoryEnum = pgEnum("grocery_category", [
  "Produce",
  "Dairy",
  "Bakery",
  "Pantry",
  "Snacks",
]);

export const priorityEnum = pgEnum("grocery_priority", ["Low", "High"]);

export const groceryItems = pgTable("grocery_items", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  category: categoryEnum("category").notNull().default("Produce"),
  quantity: integer("quantity").notNull().default(1),
  priority: priorityEnum("priority").notNull().default("Low"),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type GroceryItemRow = typeof groceryItems.$inferSelect;
export type NewGroceryItemRow = typeof groceryItems.$inferInsert;
