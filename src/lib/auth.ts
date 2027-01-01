import { verifyToken } from "@clerk/backend";

interface CachedTokenEntry {
  userId: string;
  expiresAtMs: number;
}

const TOKEN_CACHE_MAX = 200;
const TOKEN_EXPIRY_MARGIN_MS = 5_000;
const verifiedTokenCache = new Map<string, CachedTokenEntry>();

function getCachedUserId(token: string): string | null {
  const entry = verifiedTokenCache.get(token);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAtMs) {
    verifiedTokenCache.delete(token);
    return null;
  }
  return entry.userId;
}

function setCachedUserId(token: string, userId: string, expSeconds?: number) {
  if (verifiedTokenCache.size >= TOKEN_CACHE_MAX) {
    const oldestKey = verifiedTokenCache.keys().next().value;
    if (oldestKey !== undefined) {
      verifiedTokenCache.delete(oldestKey);
    }
  }
  const now = Date.now();
  const expiresAtMs =
    typeof expSeconds === "number"
      ? Math.min(expSeconds * 1000 - TOKEN_EXPIRY_MARGIN_MS, now + 55_000)
      : now + 30_000;

  if (expiresAtMs > now) {
    verifiedTokenCache.set(token, { userId, expiresAtMs });
  }
}

export async function requireUserId(
  request: Request
): Promise<{ userId: string } | { error: Response }> {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) {
    return {
      error: Response.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  const cachedUserId = getCachedUserId(token);
  if (cachedUserId) {
    return { userId: cachedUserId };
  }

  const secretKey = process.env.CLERK_SECRET_KEY;
  const jwtKey = process.env.CLERK_JWT_KEY;

  if (!secretKey && !jwtKey) {
    return {
      error: Response.json(
        {
          error:
            "Server authentication is not configured. Set CLERK_SECRET_KEY (or CLERK_JWT_KEY) in .env.",
        },
        { status: 500 }
      ),
    };
  }

  try {
    const payload = await verifyToken(token, {
      ...(secretKey ? { secretKey } : {}),
      ...(jwtKey ? { jwtKey } : {}),
    });

    if (!payload.sub) {
      return {
        error: Response.json({ error: "Invalid session token." }, { status: 401 }),
      };
    }

    setCachedUserId(token, payload.sub, payload.exp);
    return { userId: payload.sub };
  } catch {
    return {
      error: Response.json(
        { error: "Unauthorized or expired session." },
        { status: 401 }
      ),
    };
  }
}
