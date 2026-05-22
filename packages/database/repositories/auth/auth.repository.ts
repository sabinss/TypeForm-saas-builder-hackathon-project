import { BaseRepository } from "../base.repository";
import { usersTable } from "../../schema";
import { db } from "../../db";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
};

class AuthRepository extends BaseRepository<
  typeof usersTable,
  typeof usersTable.$inferInsert,
  typeof usersTable.$inferSelect
> {
  constructor() {
    super(usersTable);
  }

  public async createUser(data: typeof usersTable.$inferInsert): Promise<PublicUser> {
    try {
      const [user] = await db
        .insert(usersTable)
        .values({
          name: data.name,
          email: data.email,
          password: data.password,
        })
        .returning({
          id: usersTable.id,
          name: usersTable.name,
          email: usersTable.email,
        });

      if (!user) {
        throw new Error("Failed to create user");
      }

      return user;
    } catch (error) {
      console.log("create user failed", error);
      const pgError = error as { code?: string };
      if (pgError.code === "23505") {
        throw new Error("Email already registered");
      }
      throw error;
    }
  }

  public async findByEmail(email: string) {
    return this.findByField("email", email);
  }

  public async login(email: string, password: string) {
    return this.findByEmail(email);
  }
}

export const authRepository = new AuthRepository();
