import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return NextResponse.json([]);

  const now = new Date();
  const upcoming = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const tasks = await db.task.findMany({
    where: {
      organizationId: orgId,
      completed: false,
      OR: [
        { dueDate: { lte: upcoming, gte: now } },
        { scheduledDate: { lte: upcoming, gte: now } },
      ],
    },
    orderBy: { dueDate: "asc" },
  });

  return NextResponse.json(
    tasks.map((t) => ({
      id: t.id,
      title: t.title,
      dueDate: t.dueDate,
      scheduledDate: t.scheduledDate,
      frequency: t.frequency,
    }))
  );
}
