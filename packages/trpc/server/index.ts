import { router } from "./trpc";

import { healthRouter } from "./routers/health/route";
import { authRouter } from "./routers/auth/route";

export const appRouter = router({
  health: healthRouter,
  auth: authRouter,
});

/** @deprecated Use `appRouter` — kept for existing imports */
export const serverRouter = appRouter;

export { createContext } from "./context";
export type AppRouter = typeof appRouter;
export type ServerRouter = AppRouter;
