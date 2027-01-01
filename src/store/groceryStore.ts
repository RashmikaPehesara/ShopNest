import Constants from "expo-constants";
import { Platform } from "react-native";
import { create } from "zustand";
import type {
  CreateGroceryInput,
  GroceryItem,
  UpdateGroceryInput,
} from "@/types/grocery";

type GetTokenFn = () => Promise<string | null>;

interface FetchOptions {
  force?: boolean;
}

interface GroceryState {
  items: GroceryItem[];
  loading: boolean;
  hasLoaded: boolean;
  lastFetchedAt: number | null;
  error: string | null;
  fetchItems: (getToken: GetTokenFn, options?: FetchOptions) => Promise<void>;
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

const TOKEN_TTL_MS = 35_000;
const FETCH_FRESH_MS = 15_000;

let cachedToken: string | null = null;
let cachedTokenAt = 0;
let inFlightTokenPromise: Promise<string | null> | null = null;
let inFlightFetchPromise: Promise<void> | null = null;
let cachedBaseUrl: string | null = null;

export function clearAuthTokenCache() {
  cachedToken = null;
  cachedTokenAt = 0;
  inFlightTokenPromise = null;
}

async function getValidToken(
  getToken: GetTokenFn,
  forceRefresh = false
): Promise<string> {
  const now = Date.now();
  if (!forceRefresh && cachedToken && now - cachedTokenAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  if (!forceRefresh && inFlightTokenPromise) {
    const existing = await inFlightTokenPromise;
    if (existing) return existing;
  }

  inFlightTokenPromise = getToken()
    .then((token) => {
      if (token) {
        cachedToken = token;
        cachedTokenAt = Date.now();
      }
      return token;
    })
    .finally(() => {
      inFlightTokenPromise = null;
    });

  const token = await inFlightTokenPromise;
  if (!token) {
    throw new Error("Please sign in to manage your grocery list.");
  }
  return token;
}

function getApiBaseUrl(): string {
  if (cachedBaseUrl !== null) return cachedBaseUrl;

  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) {
    cachedBaseUrl = configured.replace(/\/+$/, "");
    return cachedBaseUrl;
  }

  if (Platform.OS === "web") {
    cachedBaseUrl = "";
    return cachedBaseUrl;
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.linkingUri?.replace(/^[a-z]+:\/\//, "").split("/")[0];

  cachedBaseUrl = hostUri ? `http://${hostUri}` : "";
  return cachedBaseUrl;
}

async function apiRequest<T>(
  path: string,
  getToken: GetTokenFn,
  options: RequestInit = {},
  retryOnAuth = true
): Promise<T> {
  const token = await getValidToken(getToken);
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  if (response.status === 401 && retryOnAuth) {
    clearAuthTokenCache();
    await getValidToken(getToken, true);
    return apiRequest<T>(path, getToken, options, false);
  }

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
  hasLoaded: false,
  lastFetchedAt: null,
  error: null,

  fetchItems: async (getToken, options) => {
    const force = options?.force ?? false;
    const { hasLoaded, lastFetchedAt } = get();

    if (
      !force &&
      hasLoaded &&
      lastFetchedAt !== null &&
      Date.now() - lastFetchedAt < FETCH_FRESH_MS
    ) {
      return;
    }

    if (inFlightFetchPromise) {
      return inFlightFetchPromise;
    }

    set({ loading: !hasLoaded || force, error: null });

    inFlightFetchPromise = (async () => {
      try {
        const data = await apiRequest<{ items: GroceryItem[] }>(
          "/api/groceries",
          getToken
        );
        set({
          items: data.items,
          loading: false,
          hasLoaded: true,
          lastFetchedAt: Date.now(),
        });
      } catch (err) {
        set({
          loading: false,
          error: err instanceof Error ? err.message : "Failed to load items.",
        });
      } finally {
        inFlightFetchPromise = null;
      }
    })();

    return inFlightFetchPromise;
  },

  addItem: async (input, getToken) => {
    const tempId = -(Date.now() + Math.floor(Math.random() * 1000));
    const nowIso = new Date().toISOString();
    const optimisticItem: GroceryItem = {
      id: tempId,
      userId: "pending",
      name: input.name,
      category: input.category,
      quantity: input.quantity,
      priority: input.priority,
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    set((state) => ({
      error: null,
      items: [optimisticItem, ...state.items],
    }));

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
        items: state.items.map((item) =>
          item.id === tempId ? data.item : item
        ),
        lastFetchedAt: Date.now(),
      }));
      return data.item;
    } catch (err) {
      set((state) => ({
        items: state.items.filter((item) => item.id !== tempId),
        error: err instanceof Error ? err.message : "Failed to add item.",
      }));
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

  reset: () => {
    clearAuthTokenCache();
    inFlightFetchPromise = null;
    set({
      items: [],
      loading: false,
      hasLoaded: false,
      lastFetchedAt: null,
      error: null,
    });
  },
}));
