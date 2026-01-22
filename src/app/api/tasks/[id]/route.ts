import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";
import { TaskFrequency } from "@prisma/client";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "ANNUALLY"]).optional(),
  category: z.string().optional(),
  completed: z.boolean().optional(),
  dueDate: z.union([z.string(), z.date()]).nullable().optional().transform((v) => (v ? new Date(v as string) : null)),
  scheduledDate: z.union([z.string(), z.date()]).nullable().optional().transform((v) => (v ? new Date(v as string) : null)),
  assignedToId: z.string().nullable().optional(),
  orderIndex: z.number().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  const data = parsed.data as Record<string, unknown>;
  if (data.completed === true) data.completedAt = new Date();
  if (data.completed === false) data.completedAt = null;
  const task = await db.task.update({
    where: { id },
    data: {
      ...data,
      frequency: data.frequency as TaskFrequency | undefined,
    },
  });
  return NextResponse.json(task);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await db.task.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
