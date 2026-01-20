"use client";

import { api } from "~/trpc/react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { FolderOpen } from "lucide-react";

export default function WorkflowsPage() {
  const { data: workflows, isLoading } = api.workflow.list.useQuery();
  const utils = api.useUtils();
  const applyTemplate = api.workflow.applyTemplate.useMutation({
    onSuccess: () => {
      utils.task.list.invalidate();
      utils.dashboard.stats.invalidate();
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Custom Workflows</h1>
      <p className="text-slate-600">
        Apply saved templates to quickly add duty sets for your center.
      </p>
      {isLoading ? (
        <p className="text-slate-500">Loading...</p>
      ) : !workflows?.length ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderOpen className="mb-4 h-12 w-12 text-slate-400" />
            <p className="text-slate-500">No workflows yet.</p>
            <p className="text-sm text-slate-400">
              Create templates from your task lists to reuse them later.
            </p>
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
                  onClick={() => applyTemplate.mutate({ workflowId: w.id })}
                  disabled={applyTemplate.isPending || w._count.tasks === 0}
                >
                  Apply Template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
