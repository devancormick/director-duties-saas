import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const workflowRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    const orgId = ctx.session.user.organizationId;
    if (!orgId) return [];
    return ctx.db.workflowTemplate.findMany({
      where: { organizationId: orgId },
      include: { _count: { select: { tasks: true } } },
    });
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        centerType: z.string().optional(),
        stateCode: z.string().optional(),
        taskIds: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const orgId = ctx.session.user.organizationId;
      if (!orgId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Organization required",
        });
      }
      return ctx.db.workflowTemplate.create({
        data: {
          name: input.name,
          centerType: input.centerType,
          stateCode: input.stateCode,
          organizationId: orgId,
        },
      });
    }),

  applyTemplate: protectedProcedure
    .input(z.object({ workflowId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const orgId = ctx.session.user.organizationId;
      if (!orgId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Organization required" });
      }
      const workflow = await ctx.db.workflowTemplate.findFirst({
        where: { id: input.workflowId, organizationId: orgId },
        include: { tasks: true },
      });
      if (!workflow) throw new TRPCError({ code: "NOT_FOUND" });
      const max = await ctx.db.task.aggregate({
        where: { organizationId: orgId },
        _max: { orderIndex: true },
      });
      let idx = (max._max.orderIndex ?? -1) + 1;
      const created = [];
      for (const t of workflow.tasks) {
        created.push(
          ctx.db.task.create({
            data: {
              title: t.title,
              description: t.description,
              frequency: t.frequency,
              category: t.category,
              organizationId: orgId,
              workflowId: workflow.id,
              orderIndex: idx++,
            },
          })
        );
      }
      return ctx.db.$transaction(created);
    }),
});
