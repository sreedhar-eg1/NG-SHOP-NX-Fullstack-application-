import { Request } from "express";
import { expressjwt } from "express-jwt";
import { Jwt } from "jsonwebtoken";

export function authJwt() {
  const secret = process.env.SECRET as string;
  const api = process.env.API_URL as string;

  return expressjwt({
    secret,
    algorithms: ["HS256"],
    isRevoked: isRevokedCallback,
  }).unless({
    path: [
      { url: /\/public\/uploads(.*)/, methods: ["GET", "OPTIONS"] },
      { url: /\/api\/v1\/products(.*)/, methods: ["GET", "OPTIONS"] },
      { url: /\/api\/v1\/categories(.*)/, methods: ["GET", "OPTIONS"] },
      { url: /\/api\/v1\/orders(.*)/, methods: ["GET", "POST", "OPTIONS"] },
      `${api}/users/login`,
      `${api}/users/register`,
    ],
  });
}

async function isRevokedCallback(
  req: Request,
  token: Jwt | undefined,
): Promise<boolean> {
  const payload = token?.payload as
    | { userId?: string; isAdmin?: boolean }
    | undefined;

  // Admins have full access
  if (payload?.isAdmin) {
    return false;
  }

  // Allow logged-in customers to read or update their own user record
  const isUserSelfRoute =
    (req.originalUrl.startsWith("/api/v1/users") && req.method === "GET") ||
    req.method === "PUT";

  if (isUserSelfRoute && payload?.userId) {
    return false;
  }

  const isProductReviewRoute =
    /^\/api\/v1\/products\/[a-fA-F0-9]{24}\/reviews$/.test(req.originalUrl) &&
    req.method === "POST";

  if (isProductReviewRoute && payload?.userId) {
    return false;
  }

  const isCustomerOrderRoute =
    (req.originalUrl === "/api/v1/orders" ||
      req.originalUrl === "/api/v1/orders/create-checkout-session") &&
    req.method === "POST";

  if (isCustomerOrderRoute && payload?.userId) {
    return false;
  }

  return true;
}
