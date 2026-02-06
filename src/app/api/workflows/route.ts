import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";

const createSchema = z.object({
  name: z.string().min(1),
  centerType: z.string().optional(),
  stateCode: z.string().optional(),
  taskIds: z.array(z.string()),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return NextResponse.json([]);
  const workflows = await db.workflowTemplate.findMany({
    where: { organizationId: orgId },
    include: { _count: { select: { tasks: true } } },
  });
  return NextResponse.json(workflows);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return NextResponse.json({ error: "Organization required" }, { status: 400 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  const workflow = await db.workflowTemplate.create({
    data: {
      name: parsed.data.name,
      centerType: parsed.data.centerType,
      stateCode: parsed.data.stateCode,
      organizationId: orgId,
    },
  });
  if (parsed.data.taskIds.length > 0) {
    const sourceTasks = await db.task.findMany({
      where: { id: { in: parsed.data.taskIds }, organizationId: orgId },
      orderBy: { orderIndex: "asc" },
    });
    for (let i = 0; i < sourceTasks.length; i++) {
      const t = sourceTasks[i]!;
      await db.task.create({
        data: {
          title: t.title,
          description: t.description,
          frequency: t.frequency,
          category: t.category,
          organizationId: orgId,
          workflowId: workflow.id,
          orderIndex: i,
        },
      });
    }
  }
  return NextResponse.json(workflow);
}
