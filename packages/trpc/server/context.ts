import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { Request, Response } from "express";
import { authService, getAccessTokenFromCookieHeader, type SessionPayload } from "@repo/services/auth";

export type Context = {
  req: Request;
  res: Response;
  user: SessionPayload | null;
};

export async function createContext({ req, res }: CreateExpressContextOptions): Promise<Context> {
  let user: SessionPayload | null = null;

  const accessToken = getAccessTokenFromCookieHeader(req.headers.cookie);
  if (accessToken) {
    try {
      user = await authService.verifyAccessToken(accessToken);
    } catch {
      user = null;
    }
  }

  return { req, res, user };
}
