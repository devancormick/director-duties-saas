"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "~/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { format, startOfMonth, addMonths, subMonths } from "date-fns";

export default function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const month = date.getMonth();
  const year = date.getFullYear();
  const { data: tasks } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => api.tasks.list(),
  });
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Monthly Planner</h1>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{format(date, "MMMM yyyy")}</CardTitle>
          <div className="flex gap-2">
            <button
              onClick={() => setDate(subMonths(date, 1))}
              className="rounded-md border px-3 py-1 text-sm hover:bg-slate-100"
            >
              Prev
            </button>
            <button
              onClick={() => setDate(addMonths(date, 1))}
              className="rounded-md border px-3 py-1 text-sm hover:bg-slate-100"
            >
              Next
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="font-medium text-slate-600">
                {d}
              </div>
            ))}
            {Array.from({
              length:
                startOfMonth(date).getDay() +
                new Date(year, month + 1, 0).getDate(),
            }).map((_, i) => {
              const dayNum = i - startOfMonth(date).getDay() + 1;
              const valid = dayNum >= 1 && dayNum <= 31;
              const dayTasks =
                tasks?.filter(
                  (t) =>
                    t.scheduledDate &&
                    new Date(t.scheduledDate).getMonth() === month &&
                    new Date(t.scheduledDate).getFullYear() === year &&
                    new Date(t.scheduledDate).getDate() === dayNum
                ) ?? [];
              return (
                <div
                  key={i}
                  className={`min-h-[80px] rounded border p-2 ${
                    valid ? "bg-white" : "bg-slate-50"
                  }`}
                >
                  {valid ? (
                    <>
                      <div className="text-right font-medium">{dayNum}</div>
                      <div className="mt-1 space-y-1">
                        {dayTasks.slice(0, 2).map((t) => (
                          <div
                            key={t.id}
                            className="truncate rounded bg-primary/10 px-1 py-0.5 text-xs text-primary"
                          >
                            {t.title}
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <div className="text-xs text-slate-500">
                            +{dayTasks.length - 2} more
                          </div>
                        )}
                      </div>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
