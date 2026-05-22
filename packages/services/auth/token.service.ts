import { SignJWT, jwtVerify } from "jose";

import { env } from "../env";

export type SessionPayload = {
  userId: string;
  email: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type TokenType = "access" | "refresh";

function getSecretKey() {
  return new TextEncoder().encode(env.JWT_SECRET);
}

export class TokenService {
  public async signTokenPair(payload: SessionPayload): Promise<AuthTokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.signToken(payload, "access", env.JWT_ACCESS_EXPIRES_IN),
      this.signToken(payload, "refresh", env.JWT_REFRESH_EXPIRES_IN),
    ]);
    return { accessToken, refreshToken };
  }

  private async signToken(
    payload: SessionPayload,
    type: TokenType,
    expiresIn: string,
  ): Promise<string> {
    return new SignJWT({ ...payload, type })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(payload.userId)
      .setIssuedAt()
      .setExpirationTime(expiresIn)
      .sign(getSecretKey());
  }

  public async verifyAccessToken(token: string): Promise<SessionPayload> {
    return this.verifyToken(token, "access");
  }

  public async verifyRefreshToken(token: string): Promise<SessionPayload> {
    return this.verifyToken(token, "refresh");
  }

  private async verifyToken(token: string, expectedType: TokenType): Promise<SessionPayload> {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });

    if (payload.type !== expectedType) {
      throw new Error(`Invalid token type: expected ${expectedType}`);
    }

    const userId = payload.sub ?? payload.userId;
    const email = payload.email;

    if (typeof userId !== "string" || typeof email !== "string") {
      throw new Error("Invalid token payload");
    }

    return { userId, email };
  }
}

export const tokenService = new TokenService();
