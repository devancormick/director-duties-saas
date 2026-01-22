"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "~/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function ReportsPage() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => api.dashboard.stats(),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Analytics & Reports</h1>
      <p className="text-slate-600">
        Monthly and annual reports on task completion. Export to PDF, CSV, or
        Excel for licensing visits.
      </p>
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
            <p className="text-sm text-slate-500">
              Export options (PDF, CSV, Excel) coming soon for compliance
              documentation.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
