"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Task } from "~/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { format, startOfMonth, addMonths, subMonths, isSameDay } from "date-fns";

export default function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState<"month" | "day">("month");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const qc = useQueryClient();
  const month = date.getMonth();
  const year = date.getFullYear();
  const { data: tasks } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => api.tasks.list(),
  });
  const updateTask = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      api.tasks.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  function scheduleTask(task: Task, day: Date) {
    updateTask.mutate({
      id: task.id,
      body: { scheduledDate: day.toISOString() },
    });
  }

  const dayTasks = (d: Date) =>
    tasks?.filter(
      (t) =>
        t.scheduledDate &&
        isSameDay(new Date(t.scheduledDate), d)
    ) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Planner</h1>
      <Tabs value={view} onValueChange={(v) => setView(v as "month" | "day")}>
        <TabsList>
          <TabsTrigger value="month">Monthly</TabsTrigger>
          <TabsTrigger value="day">Daily</TabsTrigger>
        </TabsList>
        <TabsContent value="month" className="mt-6">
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
                  const day = valid ? new Date(year, month, dayNum) : null;
                  const tasksForDay = day ? dayTasks(day) : [];
                  return (
                    <div
                      key={i}
                      onClick={() =>
                        day && (setSelectedDate(day), setView("day"))
                      }
                      className={`min-h-[80px] cursor-pointer rounded border p-2 transition-colors hover:bg-slate-50 ${
                        valid ? "bg-white" : "bg-slate-50"
                      } ${selectedDate && day && isSameDay(selectedDate, day) ? "ring-2 ring-primary" : ""}`}
                    >
                      {valid ? (
                        <>
                          <div className="text-right font-medium">
                            {dayNum}
                          </div>
                          <div className="mt-1 space-y-1">
                            {tasksForDay.slice(0, 2).map((t) => (
                              <div
                                key={t.id}
                                className="truncate rounded bg-primary/10 px-1 py-0.5 text-xs text-primary"
                              >
                                {t.title}
                              </div>
                            ))}
                            {tasksForDay.length > 2 && (
                              <div className="text-xs text-slate-500">
                                +{tasksForDay.length - 2} more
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
        </TabsContent>
        <TabsContent value="day" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>
                {selectedDate
                  ? format(selectedDate, "EEEE, MMMM d")
                  : "Select a day"}
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setView("month")}
              >
                Back to Month
              </Button>
            </CardHeader>
            <CardContent>
              {selectedDate ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-slate-700">
                      Scheduled tasks
                    </h3>
                    <ul className="mt-2 space-y-2">
                      {dayTasks(selectedDate).map((t) => (
                        <li
                          key={t.id}
                          className="flex items-center justify-between rounded border px-3 py-2"
                        >
                          <span>{t.title}</span>
                          <span className="text-xs text-slate-500">
                            {t.frequency}
                          </span>
                        </li>
                      ))}
                      {dayTasks(selectedDate).length === 0 && (
                        <p className="text-sm text-slate-500">
                          No tasks scheduled
                        </p>
                      )}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-700">
                      Schedule a task to this day
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {tasks
                        ?.filter(
                          (t) =>
                            !t.scheduledDate ||
                            !isSameDay(
                              new Date(t.scheduledDate),
                              selectedDate
                            )
                        )
                        .slice(0, 10)
                        .map((t) => (
                          <button
                            key={t.id}
                            onClick={() => scheduleTask(t, selectedDate)}
                            disabled={updateTask.isPending}
                            className="rounded border bg-slate-50 px-3 py-1 text-sm hover:bg-slate-100"
                          >
                            {t.title}
                          </button>
                        ))}
                      {(tasks?.filter(
                        (t) =>
                          !t.scheduledDate ||
                          !isSameDay(
                            new Date(t.scheduledDate),
                            selectedDate
                          )
                      ).length ?? 0) === 0 && (
                        <p className="text-sm text-slate-500">
                          All tasks are scheduled or no tasks exist
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500">
                  Click a day on the calendar to view or schedule tasks.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
