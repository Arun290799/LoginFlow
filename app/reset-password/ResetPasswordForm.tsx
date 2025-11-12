'use client';

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";

const schema = z.object({ password: z.string().min(6) });

export default function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    const res = await fetch("/api/reset-password", { 
      method: "POST", 
      headers: { "Content-Type": "application/json" }, 
      body: JSON.stringify({ token, password: data.password }) 
    });
    if (res.ok) {
      setDone(true);
      setTimeout(() => router.push("/sign-in"), 1200);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.4 }} 
        className="w-full max-w-md bg-white/10 backdrop-blur rounded-xl p-6 shadow-2xl ring-1 ring-white/20"
      >
        <h1 className="text-2xl font-semibold mb-2">Reset password</h1>
        {done ? (
          <p className="text-white/80">Password reset! Redirecting to sign in…</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input 
                type="password" 
                {...register("password")} 
                placeholder="New password" 
                className="w-full rounded-md bg-white/10 px-3 py-2 outline-none focus:ring-2 ring-indigo-400 text-white placeholder-white/50" 
              />
              {errors.password && (
                <p className="text-red-300 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>
            <button 
              type="submit"
              className="w-full bg-indigo-500 hover:bg-indigo-600 text-white py-2 px-4 rounded-md transition-colors"
            >
              Reset Password
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
