export const CATEGORIES = [
  "Produce",
  "Dairy",
  "Bakery",
  "Pantry",
  "Snacks",
] as const;

export type GroceryCategory = (typeof CATEGORIES)[number];

export const PRIORITIES = ["Low", "High"] as const;

export type GroceryPriority = (typeof PRIORITIES)[number];

export interface GroceryItem {
  id: number;
  userId: string;
  name: string;
  category: GroceryCategory;
  quantity: number;
  priority: GroceryPriority;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGroceryInput {
  name: string;
  category: GroceryCategory;
  quantity: number;
  priority: GroceryPriority;
}

export interface UpdateGroceryInput {
  name?: string;
  category?: GroceryCategory;
  quantity?: number;
  priority?: GroceryPriority;
  completed?: boolean;
}
