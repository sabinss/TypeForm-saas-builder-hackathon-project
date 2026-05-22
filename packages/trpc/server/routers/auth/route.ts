import { LoginInput, RegisterInput, RegisterOutput } from "@repo/schemas";
import { authService, setAuthCookies } from "@repo/services/auth";
import { publicProcedure, protectedProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import { z, zodUndefinedModel } from "../../schema";

const getPath = generatePath("/authentication");

export const authRouter = router({
  register: publicProcedure
    .meta({ openapi: { method: "POST", path: getPath("/register"), tags: ["Authentication"] } })
    .input(RegisterInput)
    .output(RegisterOutput)
    .mutation(async ({ input, ctx }) => {
      const result = await authService.register(input);

      const tokens = await authService.issueTokens({
        userId: result.user.id,
        email: result.user.email,
      });

      setAuthCookies(ctx.res, tokens);

      return result;
    }),

  login: publicProcedure
    .meta({ openapi: { method: "POST", path: getPath("/login"), tags: ["Authentication"] } })
    .input(LoginInput)
    .output(RegisterOutput)
    .mutation(async ({ input, ctx }) => {
      const result = await authService.login(input);
      const tokens = await authService.issueTokens({
        userId: result.user.id,
        email: result.user.email,
      });
      console.log("tokens", ctx.res);

      setAuthCookies(ctx.res, tokens);

      return result;
    }),

  /** Step 2: verify access token from cookie on later requests */
  me: protectedProcedure
    .meta({ openapi: { method: "GET", path: getPath("/me"), tags: ["Authentication"] } })
    .input(zodUndefinedModel)
    .output(
      z.object({
        userId: z.string(),
        email: z.string(),
      }),
    )
    .query(({ ctx }) => ctx.user),
});
