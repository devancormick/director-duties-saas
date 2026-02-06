import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "~/server/auth.config";
import { db } from "~/server/db";
import { format } from "date-fns";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orgId = session.user.organizationId ?? undefined;
  if (!orgId) return NextResponse.json({ error: "No organization" }, { status: 400 });

  const { searchParams } = new URL(req.url);
  const formatType = searchParams.get("format") ?? "csv";

  const tasks = await db.task.findMany({
    where: { organizationId: orgId },
    include: { assignedTo: { select: { name: true } } },
    orderBy: [{ frequency: "asc" }, { orderIndex: "asc" }],
  });

  const rows = tasks.map((t) => ({
    Title: t.title,
    Description: t.description ?? "",
    Frequency: t.frequency,
    Completed: t.completed ? "Yes" : "No",
    DueDate: t.dueDate ? format(t.dueDate, "yyyy-MM-dd") : "",
    ScheduledDate: t.scheduledDate ? format(t.scheduledDate, "yyyy-MM-dd") : "",
    AssignedTo: t.assignedTo?.name ?? "",
    Category: t.category ?? "",
  }));

  if (formatType === "csv") {
    const header = rows.length ? Object.keys(rows[0]!).join(",") : "Title,Description,Frequency,Completed,DueDate,ScheduledDate,AssignedTo,Category";
    const lines = rows.map((r) => Object.values(r).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const csv = [header, ...lines].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="tasks-${format(new Date(), "yyyy-MM-dd")}.csv"`,
      },
    });
  }

  if (formatType === "xlsx") {
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Tasks");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    return new NextResponse(buf, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="tasks-${format(new Date(), "yyyy-MM-dd")}.xlsx"`,
      },
    });
  }

  if (formatType === "pdf") {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Director's Duties - Task Report", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated ${format(new Date(), "PPpp")}`, 14, 28);
    let y = 40;
    doc.setFontSize(9);
    rows.forEach((r, i) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(`${i + 1}. ${r.Title} [${r.Frequency}] ${r.Completed}`, 14, y);
      y += 6;
    });
    const buf = doc.output("arraybuffer");
    return new NextResponse(buf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="tasks-${format(new Date(), "yyyy-MM-dd")}.pdf"`,
      },
    });
  }

  return NextResponse.json({ error: "Invalid format" }, { status: 400 });
}
