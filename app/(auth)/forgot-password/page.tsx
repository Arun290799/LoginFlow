"use client";
import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";

const schema = z.object({ email: z.string().email() });

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    await fetch("/api/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setSent(true);
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md bg-white/10 backdrop-blur rounded-xl p-6 shadow-2xl ring-1 ring-white/20">
        <h1 className="text-2xl font-semibold mb-2">Forgot password</h1>
        {sent ? (
          <p className="text-white/80">If an account exists for that email, a reset link has been sent.</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input {...register("email")} placeholder="Email" className="w-full rounded-md bg-white/10 px-3 py-2 outline-none focus:ring-2 ring-indigo-400" />
              {errors.email && <p className="text-red-300 text-sm mt-1">{errors.email.message}</p>}
            </div>
            <button className="w-full bg-indigo-500 hover:bg-indigo-600 transition-colors rounded-md py-2 font-medium">Send reset link</button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
