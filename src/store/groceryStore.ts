import Constants from "expo-constants";
import { Platform } from "react-native";
import { create } from "zustand";
import type {
  CreateGroceryInput,
  GroceryItem,
  UpdateGroceryInput,
} from "@/types/grocery";

type GetTokenFn = () => Promise<string | null>;

interface GroceryState {
  items: GroceryItem[];
  loading: boolean;
  error: string | null;
  fetchItems: (getToken: GetTokenFn) => Promise<void>;
  addItem: (
    input: CreateGroceryInput,
    getToken: GetTokenFn
  ) => Promise<GroceryItem | null>;
  updateItem: (
    id: number,
    updates: UpdateGroceryInput,
    getToken: GetTokenFn
  ) => Promise<void>;
  deleteItem: (id: number, getToken: GetTokenFn) => Promise<void>;
  clearCompleted: (getToken: GetTokenFn) => Promise<number>;
  clearError: () => void;
  reset: () => void;
}

function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  if (Platform.OS === "web") return "";

  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.linkingUri?.replace(/^[a-z]+:\/\//, "").split("/")[0];

  if (hostUri) {
    return `http://${hostUri}`;
  }

  return "";
}

async function apiRequest<T>(
  path: string,
  getToken: GetTokenFn,
  options: RequestInit = {}
): Promise<T> {
  const token = await getToken();
  if (!token) {
    throw new Error("Please sign in to manage your grocery list.");
  }

  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : `Request failed (${response.status}).`;
    throw new Error(message);
  }

  return data as T;
}

export const useGroceryStore = create<GroceryState>((set, get) => ({
  items: [],
  loading: false,
  error: null,

  fetchItems: async (getToken) => {
    set({ loading: true, error: null });
    try {
      const data = await apiRequest<{ items: GroceryItem[] }>(
        "/api/groceries",
        getToken
      );
      set({ items: data.items, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : "Failed to load items.",
      });
    }
  },

  addItem: async (input, getToken) => {
    set({ error: null });
    try {
      const data = await apiRequest<{ item: GroceryItem }>(
        "/api/groceries",
        getToken,
        {
          method: "POST",
          body: JSON.stringify(input),
        }
      );
      set((state) => ({
        items: [data.item, ...state.items],
      }));
      return data.item;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to add item.",
      });
      return null;
    }
  },

  updateItem: async (id, updates, getToken) => {
    const previous = get().items;
    set({
      error: null,
      items: previous.map((item) =>
        item.id === id
          ? { ...item, ...updates, updatedAt: new Date().toISOString() }
          : item
      ),
    });

    try {
      const data = await apiRequest<{ item: GroceryItem }>(
        `/api/groceries/${id}`,
        getToken,
        {
          method: "PATCH",
          body: JSON.stringify(updates),
        }
      );
      set((state) => ({
        items: state.items.map((item) => (item.id === id ? data.item : item)),
      }));
    } catch (err) {
      set({
        items: previous,
        error: err instanceof Error ? err.message : "Failed to update item.",
      });
    }
  },

  deleteItem: async (id, getToken) => {
    const previous = get().items;
    set({
      error: null,
      items: previous.filter((item) => item.id !== id),
    });

    try {
      await apiRequest<{ deleted: boolean }>(
        `/api/groceries/${id}`,
        getToken,
        { method: "DELETE" }
      );
    } catch (err) {
      set({
        items: previous,
        error: err instanceof Error ? err.message : "Failed to delete item.",
      });
    }
  },

  clearCompleted: async (getToken) => {
    const previous = get().items;
    const completedCount = previous.filter((i) => i.completed).length;
    if (completedCount === 0) return 0;

    set({
      error: null,
      items: previous.filter((item) => !item.completed),
    });

    try {
      const data = await apiRequest<{ deletedCount: number }>(
        "/api/groceries",
        getToken,
        { method: "DELETE" }
      );
      return data.deletedCount;
    } catch (err) {
      set({
        items: previous,
        error:
          err instanceof Error
            ? err.message
            : "Failed to clear completed items.",
      });
      return 0;
    }
  },

  clearError: () => set({ error: null }),

  reset: () => set({ items: [], loading: false, error: null }),
}));
