import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";
import { TaskFrequency } from "@prisma/client";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) {
    return NextResponse.json({
      daily: { total: 0, completed: 0 },
      weekly: { total: 0, completed: 0 },
      monthly: { total: 0, completed: 0 },
      annual: { total: 0, completed: 0 },
      overdue: 0,
    });
  }
  const [daily, weekly, monthly, annual, overdue] = await Promise.all([
    db.task.groupBy({
      by: ["completed"],
      where: { organizationId: orgId, frequency: TaskFrequency.DAILY },
      _count: true,
    }),
    db.task.groupBy({
      by: ["completed"],
      where: { organizationId: orgId, frequency: TaskFrequency.WEEKLY },
      _count: true,
    }),
    db.task.groupBy({
      by: ["completed"],
      where: { organizationId: orgId, frequency: TaskFrequency.MONTHLY },
      _count: true,
    }),
    db.task.groupBy({
      by: ["completed"],
      where: { organizationId: orgId, frequency: TaskFrequency.ANNUALLY },
      _count: true,
    }),
    db.task.count({
      where: {
        organizationId: orgId,
        completed: false,
        dueDate: { lt: new Date() },
      },
    }),
  ]);
  const toPair = (arr: { completed: boolean; _count: number }[]) => {
    const total = arr.reduce((s, x) => s + x._count, 0);
    const completed = arr.find((x) => x.completed)?._count ?? 0;
    return { total, completed };
  };
  return NextResponse.json({
    daily: toPair(daily),
    weekly: toPair(weekly),
    monthly: toPair(monthly),
    annual: toPair(annual),
    overdue,
  });
}
