import type { LoginInputType, RegisterInputType, RegisterOutputType } from "@repo/schemas";
import { authRepository } from "@repo/database";

import { hashPassword, verifyPassword } from "./password";
import { tokenService, type AuthTokens, type SessionPayload } from "./token.service";

class AuthService {
  public async register(input: RegisterInputType): Promise<RegisterOutputType> {
    const passwordHash = await hashPassword(input.password);

    const user = await authRepository.createUser({
      name: input.name,
      email: input.email,
      password: passwordHash,
    });

    return { user };
  }

  public async issueTokens(payload: SessionPayload): Promise<AuthTokens> {
    return tokenService.signTokenPair(payload);
  }

  public async verifyAccessToken(token: string): Promise<SessionPayload> {
    return tokenService.verifyAccessToken(token);
  }

  public async login(input: LoginInputType): Promise<RegisterOutputType> {
    const user = await authRepository.findByEmail(input.email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const valid = await verifyPassword(input.password, user.password);
    if (!valid) {
      throw new Error("Invalid email or password");
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  public verifyPassword = verifyPassword;
  public tokens = tokenService;
}

export const authService = new AuthService();
