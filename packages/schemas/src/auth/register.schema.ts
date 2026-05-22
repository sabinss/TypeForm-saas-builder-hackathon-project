import { z } from "zod";

export const RegisterInput = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

export const LoginInput = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type LoginInputType = z.infer<typeof LoginInput>;

export type RegisterInputType = z.infer<typeof RegisterInput>;

export const RegisterOutput = z.object({
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
  }),
});

export type RegisterOutputType = z.infer<typeof RegisterOutput>;
