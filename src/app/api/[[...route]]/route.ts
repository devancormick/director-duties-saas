import { Hono } from "hono";
import { handle } from "hono/vercel";
import { z } from "zod";
import { eq, and, sql, lt } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { hash } from "bcryptjs";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";
import { tasks, organizations, workflowTemplates, users } from "~/server/db/schema";

type Variables = { session: NonNullable<Awaited<ReturnType<typeof getServerSession>>> };
const app = new Hono<{ Variables: Variables }>().basePath("/api");

async function authMiddleware(c: any, next: () => Promise<void>) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return c.json({ error: "Unauthorized" }, 401);
  c.set("session" as any, session);
  await next();
}

app.get("/tasks", authMiddleware, async (c) => {
  const session = c.get("session" as any);
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return c.json([]);
  const frequency = c.req.query("frequency");
  const where = frequency && ["DAILY", "WEEKLY", "MONTHLY", "ANNUALLY"].includes(frequency)
    ? and(eq(tasks.organizationId, orgId), eq(tasks.frequency, frequency as "DAILY" | "WEEKLY" | "MONTHLY" | "ANNUALLY"))
    : eq(tasks.organizationId, orgId);
  const result = await db.select().from(tasks).where(where).orderBy(tasks.orderIndex, tasks.createdAt);
  return c.json(result);
});

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "ANNUALLY"]),
  category: z.string().optional(),
});

app.post("/tasks", authMiddleware, async (c) => {
  const session = c.get("session" as any);
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return c.json({ error: "Organization required" }, 400);
  const body = createTaskSchema.safeParse(await c.req.json());
  if (!body.success) return c.json({ error: body.error.message }, 400);
  const [max] = await db.select({ m: sql<number>`max(${tasks.orderIndex})` }).from(tasks).where(eq(tasks.organizationId, orgId));
  const [task] = await db.insert(tasks).values({
    title: body.data.title,
    description: body.data.description,
    frequency: body.data.frequency,
    category: body.data.category,
    organizationId: orgId,
    orderIndex: ((max?.m as number) ?? -1) + 1,
  }).returning();
  return c.json(task);
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  completed: z.boolean().optional(),
});

app.patch("/tasks/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");
  const body = updateTaskSchema.safeParse(await c.req.json());
  if (!body.success) return c.json({ error: body.error.message }, 400);
  const data: Record<string, unknown> = { ...body.data };
  if (body.data.completed === true) data.completedAt = new Date();
  if (body.data.completed === false) data.completedAt = null;
  const [task] = await db.update(tasks).set(data).where(eq(tasks.id, id)).returning();
  return c.json(task);
});

app.delete("/tasks/:id", authMiddleware, async (c) => {
  await db.delete(tasks).where(eq(tasks.id, c.req.param("id")));
  return c.json({ ok: true });
});

app.get("/dashboard/stats", authMiddleware, async (c) => {
  const session = c.get("session" as any);
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) {
    return c.json({ daily: { total: 0, completed: 0 }, weekly: { total: 0, completed: 0 }, monthly: { total: 0, completed: 0 }, annual: { total: 0, completed: 0 }, overdue: 0 });
  }
  const freqStats = async (f: "DAILY" | "WEEKLY" | "MONTHLY" | "ANNUALLY") => {
    const all = await db.select({ completed: tasks.completed }).from(tasks).where(and(eq(tasks.organizationId, orgId), eq(tasks.frequency, f)));
    const total = all.length;
    const completed = all.filter((x) => x.completed).length;
    return { total, completed };
  };
  const [daily, weekly, monthly, annual, overdue] = await Promise.all([
    freqStats("DAILY"),
    freqStats("WEEKLY"),
    freqStats("MONTHLY"),
    freqStats("ANNUALLY"),
    db.select({ count: sql<number>`count(*)` }).from(tasks).where(and(eq(tasks.organizationId, orgId), eq(tasks.completed, false), lt(tasks.dueDate, new Date()))).then((r) => Number(r[0]?.count ?? 0)),
  ]);
  return c.json({ daily, weekly, monthly, annual, overdue });
});

app.get("/workflows", authMiddleware, async (c) => {
  const session = c.get("session" as any);
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return c.json([]);
  const list = await db.select().from(workflowTemplates).where(eq(workflowTemplates.organizationId, orgId));
  const withCount = await Promise.all(list.map(async (w) => {
    const count = await db.select({ c: sql<number>`count(*)` }).from(tasks).where(eq(tasks.workflowId, w.id));
    return { ...w, _count: { tasks: Number(count[0]?.c ?? 0) } };
  }));
  return c.json(withCount);
});

app.post("/workflows/apply", authMiddleware, async (c) => {
  const session = c.get("session" as any);
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return c.json({ error: "Organization required" }, 400);
  const body = z.object({ workflowId: z.string() }).safeParse(await c.req.json());
  if (!body.success) return c.json({ error: body.error.message }, 400);
  const workflow = await db.select().from(workflowTemplates).where(and(eq(workflowTemplates.id, body.data.workflowId), eq(workflowTemplates.organizationId, orgId))).limit(1);
  if (!workflow[0]) return c.json({ error: "Not found" }, 404);
  const wfTasks = await db.select().from(tasks).where(eq(tasks.workflowId, workflow[0].id));
  const [max] = await db.select({ m: sql<number>`max(${tasks.orderIndex})` }).from(tasks).where(eq(tasks.organizationId, orgId));
  let idx = ((max?.m as number) ?? -1) + 1;
  for (const t of wfTasks) {
    await db.insert(tasks).values({
      title: t.title,
      description: t.description,
      frequency: t.frequency,
      category: t.category,
      organizationId: orgId,
      workflowId: workflow[0].id,
      orderIndex: idx++,
    });
  }
  return c.json({ ok: true });
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  organizationName: z.string().min(1).optional(),
});

app.post("/auth/register", async (c) => {
  const body = registerSchema.safeParse(await c.req.json());
  if (!body.success) return c.json({ error: body.error.message }, 400);
  const [existing] = await db.select().from(users).where(eq(users.email, body.data.email)).limit(1);
  if (existing) return c.json({ error: "Email already registered" }, 409);
  const passwordHash = await hash(body.data.password, 12);
  let orgId: string | undefined;
  if (body.data.organizationName) {
    const [org] = await db.insert(organizations).values({ name: body.data.organizationName }).returning();
    orgId = org?.id;
  }
  const [user] = await db.insert(users).values({
    email: body.data.email,
    passwordHash,
    name: body.data.name,
    role: "DIRECTOR",
    organizationId: orgId,
  }).returning();
  return c.json({ id: user!.id, email: user!.email, name: user!.name, organizationId: user!.organizationId });
});

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);
