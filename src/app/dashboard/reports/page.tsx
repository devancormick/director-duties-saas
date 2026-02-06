"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "~/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { BarChart3, Download } from "lucide-react";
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

export default function ReportsPage() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => api.dashboard.stats(),
  });

  const chartData = stats
    ? [
        {
          name: "Daily",
          completed: stats.daily.completed,
          total: stats.daily.total,
          pct: stats.daily.total
            ? Math.round((stats.daily.completed / stats.daily.total) * 100)
            : 0,
        },
        {
          name: "Weekly",
          completed: stats.weekly.completed,
          total: stats.weekly.total,
          pct: stats.weekly.total
            ? Math.round((stats.weekly.completed / stats.weekly.total) * 100)
            : 0,
        },
        {
          name: "Monthly",
          completed: stats.monthly.completed,
          total: stats.monthly.total,
          pct: stats.monthly.total
            ? Math.round((stats.monthly.completed / stats.monthly.total) * 100)
            : 0,
        },
        {
          name: "Annual",
          completed: stats.annual.completed,
          total: stats.annual.total,
          pct: stats.annual.total
            ? Math.round((stats.annual.completed / stats.annual.total) * 100)
            : 0,
        },
      ]
    : [];

  function exportReport(format: "csv" | "xlsx" | "pdf") {
    window.open(`/api/export?format=${format}`, "_blank");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Analytics & Reports</h1>
      <p className="text-slate-600">
        Monthly and annual reports on task completion. Export to PDF, CSV, or
        Excel for licensing visits and compliance documentation.
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => exportReport("csv")}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
        <Button variant="outline" onClick={() => exportReport("xlsx")}>
          <Download className="mr-2 h-4 w-4" />
          Export Excel
        </Button>
        <Button variant="outline" onClick={() => exportReport("pdf")}>
          <Download className="mr-2 h-4 w-4" />
          Export PDF
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Completion Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border p-4">
                <p className="text-sm text-slate-600">Daily</p>
                <p className="text-2xl font-semibold">
                  {stats?.daily.total
                    ? Math.round(
                        ((stats.daily.completed ?? 0) / stats.daily.total) * 100
                      )
                    : 0}
                  %
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-slate-600">Weekly</p>
                <p className="text-2xl font-semibold">
                  {stats?.weekly.total
                    ? Math.round(
                        ((stats.weekly.completed ?? 0) / stats.weekly.total) *
                          100
                      )
                    : 0}
                  %
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-slate-600">Monthly</p>
                <p className="text-2xl font-semibold">
                  {stats?.monthly.total
                    ? Math.round(
                        ((stats.monthly.completed ?? 0) / stats.monthly.total) *
                          100
                      )
                    : 0}
                  %
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm text-slate-600">Annual</p>
                <p className="text-2xl font-semibold">
                  {stats?.annual.total
                    ? Math.round(
                        ((stats.annual.completed ?? 0) / stats.annual.total) *
                          100
                      )
                    : 0}
                  %
                </p>
              </div>
            </div>
            <div className="h-[300px]">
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
