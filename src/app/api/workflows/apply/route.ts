import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";

const schema = z.object({ workflowId: z.string() });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return NextResponse.json({ error: "Organization required" }, { status: 400 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  const workflow = await db.workflowTemplate.findFirst({
    where: { id: parsed.data.workflowId, organizationId: orgId },
    include: { tasks: true },
  });
  if (!workflow) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const max = await db.task.aggregate({
    where: { organizationId: orgId },
    _max: { orderIndex: true },
  });
  let idx = (max._max.orderIndex ?? -1) + 1;
  const created = [];
  for (const t of workflow.tasks) {
    created.push(
      db.task.create({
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
  await db.$transaction(created);
  return NextResponse.json({ ok: true });
}
