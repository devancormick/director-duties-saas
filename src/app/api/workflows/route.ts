import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";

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
