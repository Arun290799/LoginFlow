"use client";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default function SignInPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setAuthError(null);
    const res = await signIn("credentials", { email: data.email, password: data.password, redirect: false });
    if (res?.ok) {
      router.push("/dashboard");
    } else if (res?.error) {
      setAuthError("Incorrect email or password");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md bg-white/10 backdrop-blur rounded-xl p-6 shadow-2xl ring-1 ring-white/20">
        <h1 className="text-2xl font-semibold mb-1">Welcome back</h1>
        <p className="text-sm text-white/70 mb-6">Sign in to continue</p>
        {authError && (
          <div className="mb-4 text-sm text-red-300">{authError}</div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input {...register("email")} placeholder="Email" className="w-full rounded-md bg-white/10 px-3 py-2 outline-none focus:ring-2 ring-indigo-400" />
            {errors.email && <p className="text-red-300 text-sm mt-1">{errors.email.message}</p>}
          </div>
          <div className="relative">
            <input type={showPassword ? "text" : "password"} {...register("password")} placeholder="Password" className="w-full rounded-md bg-white/10 px-3 py-2 pr-16 outline-none focus:ring-2 ring-indigo-400" />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-2 my-auto h-8 w-8 grid place-items-center"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            {errors.password && <p className="text-red-300 text-sm mt-1">{errors.password.message}</p>}
          </div>
          <button disabled={loading} className="w-full rounded-md py-2 font-medium text-white bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500 hover:from-indigo-600 hover:via-violet-600 hover:to-fuchsia-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer">{loading ? "Signing in..." : "Sign in"}</button>
        </form>
        <div className="my-4 flex items-center gap-3"><div className="h-px flex-1 bg-white/20" /><span className="text-white/60 text-sm">or</span><div className="h-px flex-1 bg-white/20" /></div>
        <button onClick={() => signIn("google", { callbackUrl: "/dashboard" })} className="w-full rounded-md py-2 px-3 font-medium text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm hover:shadow inline-flex items-center justify-center gap-2 cursor-pointer">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.813 32.324 29.273 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.869 6.053 29.706 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.651-.389-3.917"/>
            <path fill="#FF3D00" d="M6.306 14.691l6.571 4.818C14.373 16.045 18.839 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.869 6.053 29.706 4 24 4c-7.837 0-14.492 4.437-17.694 10.691"/>
            <path fill="#4CAF50" d="M24 44c5.186 0 9.86-1.977 13.409-5.197l-6.191-5.238C29.166 35.091 26.715 36 24 36c-5.252 0-9.78-3.653-11.292-8.599l-6.52 5.025C9.356 39.556 16.135 44 24 44"/>
            <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-1.091 3.135-3.286 5.61-6.084 7.08l.005-.003l6.191 5.238C33.213 41.205 36 44 36 44C41.526 38.955 45 31.955 45 24c0-1.341-.138-2.651-.389-3.917"/>
          </svg>
          Continue with Google
        </button>
        <div className="text-sm mt-4 flex justify-between">
          <Link href="/sign-up" className="text-indigo-300 hover:underline">Create account</Link>
          <Link href="/forgot-password" className="text-indigo-300 hover:underline">Forgot password?</Link>
        </div>
      </motion.div>
    </div>
  );
}
