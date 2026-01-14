import { z } from "zod";
import { TaskFrequency } from "@prisma/client";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const taskRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z
        .object({
          organizationId: z.string().optional(),
          frequency: z.nativeEnum(TaskFrequency).optional(),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const orgId =
        input?.organizationId ?? ctx.session.user.organizationId ?? undefined;
      if (!orgId) return [];
      const where: Record<string, unknown> = { organizationId: orgId };
      if (input?.frequency) where.frequency = input.frequency;
      return ctx.db.task.findMany({
        where,
        include: { assignedTo: { select: { id: true, name: true, email: true } } },
        orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        frequency: z.nativeEnum(TaskFrequency),
        category: z.string().optional(),
        dueDate: z.date().optional(),
        scheduledDate: z.date().optional(),
        organizationId: z.string().optional(),
        assignedToId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const orgId =
        input.organizationId ?? ctx.session.user.organizationId ?? undefined;
      if (!orgId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Organization required",
        });
      }
      const max = await ctx.db.task.aggregate({
        where: { organizationId: orgId },
        _max: { orderIndex: true },
      });
      return ctx.db.task.create({
        data: {
          title: input.title,
          description: input.description,
          frequency: input.frequency,
          category: input.category,
          dueDate: input.dueDate,
          scheduledDate: input.scheduledDate,
          organizationId: orgId,
          assignedToId: input.assignedToId,
          orderIndex: (max._max.orderIndex ?? -1) + 1,
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        frequency: z.nativeEnum(TaskFrequency).optional(),
        category: z.string().optional(),
        completed: z.boolean().optional(),
        dueDate: z.date().nullable().optional(),
        scheduledDate: z.date().nullable().optional(),
        assignedToId: z.string().nullable().optional(),
        orderIndex: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.task.update({
        where: { id },
        data: {
          ...data,
          completedAt:
            data.completed === true ? new Date() : data.completed === false ? null : undefined,
        },
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) =>
      ctx.db.task.delete({ where: { id: input.id } })
    ),

  reorder: protectedProcedure
    .input(z.object({ ids: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      await Promise.all(
        input.ids.map((id, i) =>
          ctx.db.task.update({
            where: { id },
            data: { orderIndex: i },
          })
        )
      );
      return { ok: true };
    }),
});
