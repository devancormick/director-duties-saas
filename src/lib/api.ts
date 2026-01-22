export interface Task {
  id: string;
  title: string;
  completed: boolean;
  scheduledDate?: string | null;
  frequency: string;
}

async function fetcher<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? res.statusText);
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
