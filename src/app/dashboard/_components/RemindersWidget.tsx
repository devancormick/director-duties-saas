"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Bell } from "lucide-react";
import Link from "next/link";

async function fetchReminders() {
  const res = await fetch("/api/reminders", { credentials: "include" });
  if (!res.ok) return [];
  return res.json();
}

export function RemindersWidget() {
  const { data: reminders } = useQuery({
    queryKey: ["reminders"],
    queryFn: fetchReminders,
  });

  if (!reminders?.length) return null;

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
      <div className="flex items-center gap-2 font-medium text-blue-800">
        <Bell className="h-4 w-4" />
        Upcoming & due this week
      </div>
      <ul className="mt-2 space-y-1 text-sm text-blue-700">
        {reminders.slice(0, 5).map((r: { id: string; title: string; dueDate?: string; scheduledDate?: string }) => (
          <li key={r.id}>
            <Link href="/dashboard/tasks" className="hover:underline">
              {r.title}
              {(r.dueDate || r.scheduledDate) && (
                <span className="ml-1 text-blue-600">
                  ({format(new Date(r.dueDate ?? r.scheduledDate!), "MMM d")})
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
