import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { db } from "~/server/db";
import { Role } from "@prisma/client";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  organizationName: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  const input = parsed.data;
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }
  const passwordHash = await hash(input.password, 12);
  let orgId: string | undefined;
  if (input.organizationName) {
    const org = await db.organization.create({
      data: { name: input.organizationName },
    });
    orgId = org.id;
  }
  const user = await db.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
      role: Role.DIRECTOR,
      organizationId: orgId,
    },
  });
  return NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
    organizationId: user.organizationId,
  });
}
