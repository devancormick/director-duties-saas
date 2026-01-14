import { z } from "zod";
import { hash } from "bcryptjs";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";
import { Role } from "@prisma/client";

export const authRouter = createTRPCRouter({
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().min(1),
        organizationName: z.string().min(1).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.user.findUnique({
        where: { email: input.email },
      });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Email already registered",
        });
      }
      const passwordHash = await hash(input.password, 12);
      let orgId: string | undefined;
      if (input.organizationName) {
        const org = await ctx.db.organization.create({
          data: {
            name: input.organizationName,
          },
        });
        orgId = org.id;
      }
      const user = await ctx.db.user.create({
        data: {
          email: input.email,
          passwordHash,
          name: input.name,
          role: Role.DIRECTOR,
          organizationId: orgId,
        },
      });
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        organizationId: user.organizationId,
      };
    }),
});
