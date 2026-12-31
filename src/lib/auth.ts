import { verifyToken } from "@clerk/backend";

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
