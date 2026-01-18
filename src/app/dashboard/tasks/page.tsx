"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { TaskFrequency } from "@prisma/client";
import { Plus, Check, Trash2 } from "lucide-react";

const FREQUENCIES: { value: TaskFrequency; label: string }[] = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "ANNUALLY", label: "Annually" },
];

export default function TasksPage() {
  const [frequency, setFrequency] = useState<TaskFrequency>("DAILY");
  const { data: tasks, isLoading } = api.task.list.useQuery({ frequency });
  const utils = api.useUtils();
  const createTask = api.task.create.useMutation({
    onSuccess: () => utils.task.list.invalidate(),
  });
  const updateTask = api.task.update.useMutation({
    onSuccess: () => utils.task.list.invalidate(),
  });
  const deleteTask = api.task.delete.useMutation({
    onSuccess: () => utils.task.list.invalidate(),
  });
  const [newTitle, setNewTitle] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createTask.mutate({
      title: newTitle.trim(),
      frequency,
    });
    setNewTitle("");
  }

  const filtered = tasks ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Duty Tracker</h1>
      <Tabs
        value={frequency}
        onValueChange={(v) => setFrequency(v as TaskFrequency)}
      >
        <TabsList>
          {FREQUENCIES.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={frequency} className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>{FREQUENCIES.find((f) => f.value === frequency)?.label} Tasks</CardTitle>
              <form onSubmit={handleAdd} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a task..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="flex-1 rounded-md border px-3 py-2 text-sm"
                />
                <Button type="submit" size="icon" disabled={createTask.isPending}>
                  <Plus className="h-4 w-4" />
                </Button>
              </form>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-slate-500">Loading...</p>
              ) : filtered.length === 0 ? (
                <p className="text-slate-500">No tasks yet. Add one above.</p>
              ) : (
                <ul className="space-y-2">
                  {filtered.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-center justify-between rounded-md border px-3 py-2"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            updateTask.mutate({
                              id: task.id,
                              completed: !task.completed,
                            })
                          }
                          className="rounded p-1 hover:bg-slate-100"
                        >
                          <Check
                            className={`h-5 w-5 ${
                              task.completed ? "text-green-600" : "text-slate-300"
                            }`}
                          />
                        </button>
                        <span
                          className={
                            task.completed ? "text-slate-500 line-through" : ""
                          }
                        >
                          {task.title}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTask.mutate({ id: task.id })}
                        disabled={deleteTask.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
