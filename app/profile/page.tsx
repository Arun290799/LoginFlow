import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const session = await getServerSession(authConfig);
  if (!session) {
    redirect("/sign-in");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-1">Profile</h1>
        <p className="text-slate-600 mb-6">Update your display name</p>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <ProfileForm defaultName={session.user?.name ?? ""} />
        </div>
      </div>
    </main>
  );
}
