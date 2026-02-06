export interface Task {
  id: string;
  title: string;
  description?: string | null;
  completed: boolean;
  scheduledDate?: string | null;
  dueDate?: string | null;
  frequency: string;
  assignedTo?: { id: string; name: string; email: string } | null;
}

async function fetcher<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: string; message?: string };
    throw new Error(err.error ?? err.message ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  tasks: {
    list: (params?: { frequency?: string }) =>
      fetcher<Task[]>(
        `/api/tasks${params?.frequency ? `?frequency=${params.frequency}` : ""}`
      ),
    create: (body: { title: string; frequency: string; description?: string }) =>
      fetcher<unknown>("/api/tasks", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (id: string, body: Record<string, unknown>) =>
      fetcher<unknown>(`/api/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    delete: (id: string) =>
      fetcher<{ ok: boolean }>(`/api/tasks/${id}`, { method: "DELETE" }),
    reorder: (ids: string[]) =>
      fetcher<{ ok: boolean }>("/api/tasks/reorder", {
        method: "POST",
        body: JSON.stringify({ ids }),
      }),
  },
  dashboard: {
    stats: () => fetcher<{
      daily: { total: number; completed: number };
      weekly: { total: number; completed: number };
      monthly: { total: number; completed: number };
      annual: { total: number; completed: number };
      overdue: number;
    }>("/api/dashboard/stats"),
  },
  users: {
    list: () =>
      fetcher<{ id: string; name: string; email: string; role: string }[]>("/api/users"),
  },
  workflows: {
    list: () =>
      fetcher<{ id: string; name: string; centerType?: string; stateCode?: string; _count: { tasks: number } }[]>(
        "/api/workflows"
      ),
    applyTemplate: (workflowId: string) =>
      fetcher<{ ok: boolean }>("/api/workflows/apply", {
        method: "POST",
        body: JSON.stringify({ workflowId }),
      }),
    create: (body: {
      name: string;
      centerType?: string;
      stateCode?: string;
      taskIds: string[];
    }) =>
      fetcher<{ id: string }>("/api/workflows", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  auth: {
    register: (body: {
      email: string;
      password: string;
      name: string;
      organizationName?: string;
    }) =>
      fetcher<{ id: string; email: string; name: string }>(
        "/api/auth/register",
        { method: "POST", body: JSON.stringify(body) }
      ),
  },
};
