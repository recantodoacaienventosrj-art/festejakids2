import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  getAllParties,
  getPartyById,
  createParty,
  updateParty,
  deleteParty,
  getPaymentsByPartyId,
  createPayment,
  deletePayment,
  getDashboardStats,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  parties: router({
    list: publicProcedure.query(() => getAllParties()),

    get: publicProcedure
      .input((input: unknown) => input as number)
      .query(({ input }) => getPartyById(input)),

    create: publicProcedure
      .input((input: unknown) => input as any)
      .mutation(({ input }) => createParty(input)),

    update: publicProcedure
      .input((input: unknown) => input as any)
      .mutation(({ input }) => {
        const { id, ...updates } = input;
        return updateParty(id, updates);
      }),

    delete: publicProcedure
      .input((input: unknown) => input as number)
      .mutation(({ input }) => deleteParty(input)),
  }),

  payments: router({
    listByParty: publicProcedure
      .input((input: unknown) => input as number)
      .query(({ input }) => getPaymentsByPartyId(input)),

    create: publicProcedure
      .input((input: unknown) => input as any)
      .mutation(({ input }) => createPayment(input)),

    delete: publicProcedure
      .input((input: unknown) => input as number)
      .mutation(({ input }) => deletePayment(input)),
  }),

  dashboard: router({
    stats: publicProcedure.query(() => getDashboardStats()),
  }),
});

export type AppRouter = typeof appRouter;
