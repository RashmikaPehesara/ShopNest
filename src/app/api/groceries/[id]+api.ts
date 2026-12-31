import { and, eq } from "drizzle-orm";
import { requireUserId } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { groceryItems } from "@/lib/schema";
import {
  CATEGORIES,
  PRIORITIES,
  type GroceryCategory,
  type GroceryPriority,
} from "@/types/grocery";

function parseId(raw: string): number | null {
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed;
}

export async function PATCH(request: Request, { id }: { id: string }) {
  const auth = await requireUserId(request);
  if ("error" in auth) return auth.error;

  const itemId = parseId(id);
  if (!itemId) {
    return Response.json({ error: "Invalid item id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const input = (body ?? {}) as Record<string, unknown>;
  const updates: {
    name?: string;
    category?: GroceryCategory;
    quantity?: number;
    priority?: GroceryPriority;
    completed?: boolean;
    updatedAt: Date;
  } = { updatedAt: new Date() };

  if (input.name !== undefined) {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (!name || name.length > 120) {
      return Response.json(
        { error: "Item name must be between 1 and 120 characters." },
        { status: 400 }
      );
    }
    updates.name = name;
  }

  if (input.category !== undefined) {
    const category = input.category as GroceryCategory;
    if (!CATEGORIES.includes(category)) {
      return Response.json({ error: "Invalid category." }, { status: 400 });
    }
    updates.category = category;
  }

  if (input.priority !== undefined) {
    const priority = input.priority as GroceryPriority;
    if (!PRIORITIES.includes(priority)) {
      return Response.json({ error: "Invalid priority." }, { status: 400 });
    }
    updates.priority = priority;
  }

  if (input.quantity !== undefined) {
    const quantity = Number(input.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) {
      return Response.json(
        { error: "Quantity must be a whole number between 1 and 9999." },
        { status: 400 }
      );
    }
    updates.quantity = quantity;
  }

  if (input.completed !== undefined) {
    if (typeof input.completed !== "boolean") {
      return Response.json(
        { error: "Completed must be a boolean." },
        { status: 400 }
      );
    }
    updates.completed = input.completed;
  }

  try {
    const db = getDb();
    const [updated] = await db
      .update(groceryItems)
      .set(updates)
      .where(
        and(eq(groceryItems.id, itemId), eq(groceryItems.userId, auth.userId))
      )
      .returning();

    if (!updated) {
      return Response.json({ error: "Item not found." }, { status: 404 });
    }

    return Response.json({ item: updated });
  } catch (err) {
    console.error("PATCH /api/groceries/[id] error:", err);
    return Response.json(
      { error: "Failed to update grocery item." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { id }: { id: string }) {
  const auth = await requireUserId(request);
  if ("error" in auth) return auth.error;

  const itemId = parseId(id);
  if (!itemId) {
    return Response.json({ error: "Invalid item id." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(groceryItems)
      .where(
        and(eq(groceryItems.id, itemId), eq(groceryItems.userId, auth.userId))
      )
      .returning({ id: groceryItems.id });

    if (!deleted) {
      return Response.json({ error: "Item not found." }, { status: 404 });
    }

    return Response.json({ deleted: true, id: deleted.id });
  } catch (err) {
    console.error("DELETE /api/groceries/[id] error:", err);
    return Response.json(
      { error: "Failed to delete grocery item." },
      { status: 500 }
    );
  }
}
