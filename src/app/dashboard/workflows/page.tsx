"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "~/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { FolderOpen, Plus } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

export default function WorkflowsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createCenterType, setCreateCenterType] = useState("");
  const [createStateCode, setCreateStateCode] = useState("");
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const qc = useQueryClient();
  const { data: workflows, isLoading } = useQuery({
    queryKey: ["workflows"],
    queryFn: () => api.workflows.list(),
  });
  const { data: tasks } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => api.tasks.list(),
  });
  const applyTemplate = useMutation({
    mutationFn: (workflowId: string) => api.workflows.applyTemplate(workflowId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["dashboard", "stats"] });
    },
  });
  const createWorkflow = useMutation({
    mutationFn: (body: {
      name: string;
      centerType?: string;
      stateCode?: string;
      taskIds: string[];
    }) => api.workflows.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workflows"] });
      setShowCreate(false);
      setCreateName("");
      setCreateCenterType("");
      setCreateStateCode("");
      setSelectedTaskIds([]);
    },
  });

  function toggleTask(id: string) {
    setSelectedTaskIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleCreate() {
    if (!createName.trim()) return;
    createWorkflow.mutate({
      name: createName.trim(),
      centerType: createCenterType.trim() || undefined,
      stateCode: createStateCode.trim() || undefined,
      taskIds: selectedTaskIds,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Custom Workflows</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Template
        </Button>
      </div>
      <p className="text-slate-600">
        Save duty sets as templates and apply them to quickly add tasks. Create
        templates from your existing tasks or apply saved templates.
      </p>
      {isLoading ? (
        <p className="text-slate-500">Loading...</p>
      ) : !workflows?.length ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderOpen className="mb-4 h-12 w-12 text-slate-400" />
            <p className="text-slate-500">No workflows yet.</p>
            <p className="text-sm text-slate-400">
              Create a template from your task list or apply templates when you
              add them.
            </p>
            <Button className="mt-4" onClick={() => setShowCreate(true)}>
              Create Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {workflows.map((w) => (
            <Card key={w.id}>
              <CardHeader>
                <CardTitle className="text-base">{w.name}</CardTitle>
                <div className="flex gap-2 text-xs text-slate-500">
                  {w.centerType && <span>{w.centerType}</span>}
                  {w.stateCode && <span>{w.stateCode}</span>}
                  <span>{w._count.tasks} tasks</span>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  size="sm"
                  onClick={() => applyTemplate.mutate(w.id)}
                  disabled={applyTemplate.isPending || w._count.tasks === 0}
                >
                  Apply Template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog.Root open={showCreate} onOpenChange={setShowCreate}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 max-h-[90vh] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-white p-6 shadow-lg">
            <Dialog.Title className="text-lg font-semibold">
              Create Workflow Template
            </Dialog.Title>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-sm font-medium">Template Name</label>
                <input
                  type="text"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  placeholder="e.g. Monthly Licensing Duties"
                  className="mt-1 w-full rounded-md border px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Center Type</label>
                  <input
                    type="text"
                    value={createCenterType}
                    onChange={(e) => setCreateCenterType(e.target.value)}
                    placeholder="e.g. Preschool"
                    className="mt-1 w-full rounded-md border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">State Code</label>
                  <input
                    type="text"
                    value={createStateCode}
                    onChange={(e) => setCreateStateCode(e.target.value)}
                    placeholder="e.g. CA"
                    className="mt-1 w-full rounded-md border px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">
                  Select tasks to include (optional)
                </label>
                <div className="mt-2 max-h-40 overflow-y-auto rounded border p-2">
                  {tasks?.length ? (
                    tasks.map((t) => (
                      <label
                        key={t.id}
                        className="flex cursor-pointer items-center gap-2 py-1"
                      >
                        <input
                          type="checkbox"
                          checked={selectedTaskIds.includes(t.id)}
                          onChange={() => toggleTask(t.id)}
                        />
                        <span className="text-sm">{t.title}</span>
                      </label>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No tasks yet</p>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!createName.trim() || createWorkflow.isPending}
              >
                Create
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
