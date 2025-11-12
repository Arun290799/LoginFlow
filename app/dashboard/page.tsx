import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import Link from "next/link";
import LogoutButton from "@/app/components/LogoutButton";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = (await getServerSession(authConfig)) as any;
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, image: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold mb-1">Dashboard</h1>
            <p className="text-slate-600">Hello, {session?.user?.name || session?.user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 rounded-md px-4 py-2 font-medium text-white bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:from-indigo-600 hover:via-violet-600 hover:to-fuchsia-600 transition-colors shadow"
            >
              Profile
            </Link>
            <LogoutButton />
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-medium mb-3">Users</h2>
          <div className="rounded-lg border border-slate-200 bg-white">
            <ul>
              {users.length === 0 && (
                <li className="p-4 text-slate-500">No users found.</li>
              )}
              {users.map((u) => (
                <li key={u.id} className="p-4 flex items-center gap-3 border-t first:border-t-0 border-slate-100">
                  {u.image ? (
                    <img src={u.image} alt={u.name || u.email || "User"} className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <img src="/avatar-default.svg" alt={u.name || u.email || "User"} className="h-8 w-8 rounded-full object-cover" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium truncate">{u.name || "Unnamed"}</p>
                    <p className="text-sm text-slate-600 truncate">{u.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
