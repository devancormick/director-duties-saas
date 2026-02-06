"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Task } from "~/lib/api";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus, Check, Trash2, GripVertical, Pencil } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const FREQUENCIES = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "ANNUALLY", label: "Annually" },
];

function SortableTaskItem({
  task,
  onToggle,
  onDelete,
  onEdit,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: task.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return (
    <li
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between rounded-md border px-3 py-2"
    >
      <div className="flex items-center gap-2">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none rounded p-1 text-slate-400 hover:bg-slate-100"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <button
          onClick={onToggle}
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
        {task.assignedTo && (
          <span className="text-xs text-slate-500">→ {task.assignedTo.name}</span>
        )}
      </div>
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" onClick={onEdit}>
          <Pencil className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onDelete}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      </div>
    </li>
  );
}

export default function TasksPage() {
  const [frequency, setFrequency] = useState("DAILY");
  const [newTitle, setNewTitle] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const qc = useQueryClient();
  const { data: tasks, isLoading } = useQuery({
    queryKey: ["tasks", frequency],
    queryFn: () => api.tasks.list({ frequency }),
  });
  const createTask = useMutation({
    mutationFn: (body: { title: string; frequency: string }) =>
      api.tasks.create({ ...body, frequency: body.frequency }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
  const updateTask = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      api.tasks.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      setEditingTask(null);
    },
  });
  const deleteTask = useMutation({
    mutationFn: (id: string) => api.tasks.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
  const reorderTask = useMutation({
    mutationFn: (ids: string[]) => api.tasks.reorder(ids),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const items = tasks ?? [];
    const oldIndex = items.findIndex((t) => t.id === active.id);
    const newIndex = items.findIndex((t) => t.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(items, oldIndex, newIndex);
    reorderTask.mutate(reordered.map((t) => t.id));
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createTask.mutate({ title: newTitle.trim(), frequency });
    setNewTitle("");
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setEditTitle(task.title);
  }

  function saveEdit() {
    if (!editingTask || !editTitle.trim()) return;
    updateTask.mutate({ id: editingTask.id, body: { title: editTitle.trim() } });
  }

  const filtered = tasks ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Duty Tracker</h1>
      <Tabs value={frequency} onValueChange={setFrequency}>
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
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={filtered.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <ul className="space-y-2">
                      {filtered.map((task) => (
                        <SortableTaskItem
                          key={task.id}
                          task={task}
                          onToggle={() =>
                            updateTask.mutate({
                              id: task.id,
                              body: { completed: !task.completed },
                            })
                          }
                          onDelete={() => deleteTask.mutate(task.id)}
                          onEdit={() => openEdit(task)}
                        />
                      ))}
                    </ul>
                  </SortableContext>
                </DndContext>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog.Root open={!!editingTask} onOpenChange={() => setEditingTask(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
            <Dialog.Title className="text-lg font-semibold">Edit Task</Dialog.Title>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="flex-1 rounded-md border px-3 py-2"
              />
              <Button onClick={saveEdit} disabled={updateTask.isPending}>
                Save
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
