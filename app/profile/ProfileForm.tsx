"use client";
import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(100),
});

export default function ProfileForm({ defaultName }: { defaultName: string }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: defaultName || "" },
  });
  const { update } = useSession();

  const router = useRouter();
  
  const onSubmit = async (data: z.infer<typeof schema>) => {
    setServerError(null);
    setSuccess(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: data.name }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => null);
      setServerError(j?.error || "Failed to update profile");
      return;
    }
    setSuccess("Name updated successfully! Redirecting...");
    await update({ name: data.name });
    reset({ name: data.name });
    
    // Wait a moment for the success message to show, then redirect
    setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 1000);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <div className="text-sm text-red-600">{serverError}</div>}
      {success && <div className="text-sm text-green-600">{success}</div>}
      <div>
        <input
          {...register("name")}
          placeholder="Your name"
          className="w-full rounded-md bg-white px-3 py-2 outline-none border border-slate-200 focus:ring-2 ring-indigo-400"
        />
        {errors.name && (
          <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
        )}
      </div>
      <button
        disabled={isSubmitting}
        className="rounded-md py-2 px-4 font-medium text-white bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:from-indigo-600 hover:via-violet-600 hover:to-fuchsia-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
      >
        {isSubmitting ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
