import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";

const schema = z.object({ ids: z.array(z.string()) });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  await Promise.all(
    parsed.data.ids.map((id, i) =>
      db.task.update({ where: { id }, data: { orderIndex: i } })
    )
  );
  return NextResponse.json({ ok: true });
}
