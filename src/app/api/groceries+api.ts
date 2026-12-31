import { and, asc, desc, eq } from "drizzle-orm";
import { requireUserId } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { groceryItems } from "@/lib/schema";
import {
  CATEGORIES,
  PRIORITIES,
  type GroceryCategory,
  type GroceryPriority,
} from "@/types/grocery";

export async function GET(request: Request) {
  const auth = await requireUserId(request);
  if ("error" in auth) return auth.error;

  try {
    const db = getDb();
    const items = await db
      .select()
      .from(groceryItems)
      .where(eq(groceryItems.userId, auth.userId))
      .orderBy(asc(groceryItems.completed), desc(groceryItems.createdAt));

    return Response.json({ items });
  } catch (err) {
    console.error("GET /api/groceries error:", err);
    return Response.json(
      { error: "Failed to load grocery items." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireUserId(request);
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const input = (body ?? {}) as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const category = input.category as GroceryCategory;
  const priority = input.priority as GroceryPriority;
  const quantity = Number(input.quantity);

  if (!name) {
    return Response.json({ error: "Item name is required." }, { status: 400 });
  }
  if (name.length > 120) {
    return Response.json(
      { error: "Item name must be 120 characters or fewer." },
      { status: 400 }
    );
  }
  if (!CATEGORIES.includes(category)) {
    return Response.json({ error: "Invalid category." }, { status: 400 });
  }
  if (!PRIORITIES.includes(priority)) {
    return Response.json({ error: "Invalid priority." }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) {
    return Response.json(
      { error: "Quantity must be a whole number between 1 and 9999." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(groceryItems)
      .values({
        userId: auth.userId,
        name,
        category,
        quantity,
        priority,
        completed: false,
      })
      .returning();

    return Response.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/groceries error:", err);
    return Response.json(
      { error: "Failed to create grocery item." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireUserId(request);
  if ("error" in auth) return auth.error;

  try {
    const db = getDb();
    const deleted = await db
      .delete(groceryItems)
      .where(
        and(
          eq(groceryItems.userId, auth.userId),
          eq(groceryItems.completed, true)
        )
      )
      .returning({ id: groceryItems.id });

    return Response.json({ deletedCount: deleted.length });
  } catch (err) {
    console.error("DELETE /api/groceries error:", err);
    return Response.json(
      { error: "Failed to clear completed items." },
      { status: 500 }
    );
  }
}
