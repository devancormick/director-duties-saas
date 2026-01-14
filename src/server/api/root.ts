import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";
import { authRouter } from "~/server/api/routers/auth";
import { taskRouter } from "~/server/api/routers/task";
import { dashboardRouter } from "~/server/api/routers/dashboard";
import { workflowRouter } from "~/server/api/routers/workflow";

export const appRouter = createTRPCRouter({
  auth: authRouter,
  task: taskRouter,
  dashboard: dashboardRouter,
  workflow: workflowRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);
