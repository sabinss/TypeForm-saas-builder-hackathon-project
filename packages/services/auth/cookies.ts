import { parse, serialize } from "cookie";

import { env } from "../env";
import type { AuthTokens } from "./token.service";

export type SetCookieResponse = {
  setHeader(name: "Set-Cookie", value: string | string[]): void;
};

function isProduction() {
  return process.env.NODE_ENV === "production";
}

function baseCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

/** 15 minutes */
const ACCESS_MAX_AGE = 60 * 15;
/** 7 days */
const REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

export function setAuthCookies(res: SetCookieResponse, tokens: AuthTokens): void {
  res.setHeader("Set-Cookie", [
    serialize(env.ACCESS_TOKEN_COOKIE, tokens.accessToken, baseCookieOptions(ACCESS_MAX_AGE)),
    serialize(env.REFRESH_TOKEN_COOKIE, tokens.refreshToken, baseCookieOptions(REFRESH_MAX_AGE)),
  ]);
}

export function clearAuthCookies(res: SetCookieResponse): void {
  const expired = { ...baseCookieOptions(0), maxAge: 0 };
  res.setHeader("Set-Cookie", [
    serialize(env.ACCESS_TOKEN_COOKIE, "", expired),
    serialize(env.REFRESH_TOKEN_COOKIE, "", expired),
  ]);
}

export function getAccessTokenFromCookieHeader(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const cookies = parse(cookieHeader);
  return cookies[env.ACCESS_TOKEN_COOKIE] ?? null;
}

export function getRefreshTokenFromCookieHeader(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const cookies = parse(cookieHeader);
  return cookies[env.REFRESH_TOKEN_COOKIE] ?? null;
}
