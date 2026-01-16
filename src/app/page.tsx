import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "~/server/auth.config";
import { Button } from "~/components/ui/button";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gradient-to-b from-slate-50 to-slate-100 p-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Director&apos;s Duties Tracker
        </h1>
        <p className="text-lg text-slate-600 max-w-xl">
          Organize, plan, and track licensing-related duties for your childcare
          center. Manage tasks, set reminders, and stay compliant—all in one
          place.
        </p>
      </div>
      <div className="flex gap-4">
        <Button asChild>
          <Link href="/auth/signin">Sign In</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/auth/register">Register</Link>
        </Button>
      </div>
    </main>
  );
}
