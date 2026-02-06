"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "~/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import { AlertCircle } from "lucide-react";
import { RemindersWidget } from "./_components/RemindersWidget";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function StatCard({
  title,
  total,
  completed,
}: {
  title: string;
  total: number;
  completed: number;
}) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Progress value={pct} className="mb-2" />
        <p className="text-sm text-slate-600">
          {completed} / {total} completed ({pct}%)
        </p>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => api.dashboard.stats(),
  });

  const chartData = stats
    ? [
        { name: "Daily", completed: stats.daily.completed, total: stats.daily.total, pct: stats.daily.total ? Math.round((stats.daily.completed / stats.daily.total) * 100) : 0 },
        { name: "Weekly", completed: stats.weekly.completed, total: stats.weekly.total, pct: stats.weekly.total ? Math.round((stats.weekly.completed / stats.weekly.total) * 100) : 0 },
        { name: "Monthly", completed: stats.monthly.completed, total: stats.monthly.total, pct: stats.monthly.total ? Math.round((stats.monthly.completed / stats.monthly.total) * 100) : 0 },
        { name: "Annual", completed: stats.annual.completed, total: stats.annual.total, pct: stats.annual.total ? Math.round((stats.annual.completed / stats.annual.total) * 100) : 0 },
      ]
    : [];

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 w-24 rounded bg-slate-200" />
            </CardHeader>
            <CardContent>
              <div className="mb-2 h-4 w-full rounded bg-slate-200" />
              <div className="h-3 w-32 rounded bg-slate-200" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {stats?.overdue ? (
        <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
          <AlertCircle className="h-5 w-5" />
          <span>{stats.overdue} overdue task(s)</span>
        </div>
      ) : null}
      <RemindersWidget />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Daily"
          total={stats?.daily.total ?? 0}
          completed={stats?.daily.completed ?? 0}
        />
        <StatCard
          title="Weekly"
          total={stats?.weekly.total ?? 0}
          completed={stats?.weekly.completed ?? 0}
        />
        <StatCard
          title="Monthly"
          total={stats?.monthly.total ?? 0}
          completed={stats?.monthly.completed ?? 0}
        />
        <StatCard
          title="Annual"
          total={stats?.annual.total ?? 0}
          completed={stats?.annual.completed ?? 0}
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Completion by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="hsl(var(--primary))" name="Completed" />
                <Bar dataKey="total" fill="hsl(var(--muted-foreground))" name="Total" />
                <Bar dataKey="pct" fill="hsl(var(--ring))" name="Completion %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
