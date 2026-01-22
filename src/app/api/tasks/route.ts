import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";
import { TaskFrequency } from "@prisma/client";

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "ANNUALLY"]),
  category: z.string().optional(),
  dueDate: z.string().datetime().optional().transform((s) => (s ? new Date(s) : undefined)),
  scheduledDate: z.string().datetime().optional().transform((s) => (s ? new Date(s) : undefined)),
  organizationId: z.string().optional(),
  assignedToId: z.string().optional(),
});

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return NextResponse.json([]);
  const { searchParams } = new URL(req.url);
  const frequency = searchParams.get("frequency") as TaskFrequency | null;
  const where: Record<string, unknown> = { organizationId: orgId };
  if (frequency && ["DAILY", "WEEKLY", "MONTHLY", "ANNUALLY"].includes(frequency)) {
    where.frequency = frequency;
  }
  const tasks = await db.task.findMany({
    where,
    include: { assignedTo: { select: { id: true, name: true, email: true } } },
    orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(tasks);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return NextResponse.json({ error: "Organization required" }, { status: 400 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  const input = parsed.data;
  const max = await db.task.aggregate({
    where: { organizationId: orgId },
    _max: { orderIndex: true },
  });
  const task = await db.task.create({
    data: {
      title: input.title,
      description: input.description,
      frequency: input.frequency as TaskFrequency,
      category: input.category,
      dueDate: input.dueDate,
      scheduledDate: input.scheduledDate,
      organizationId: orgId,
      assignedToId: input.assignedToId,
      orderIndex: (max._max.orderIndex ?? -1) + 1,
    },
  });
  return NextResponse.json(task);
}
