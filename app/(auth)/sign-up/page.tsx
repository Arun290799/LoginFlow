"use client";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export default function SignUpPage() {
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, setError, clearErrors } = useForm<z.infer<typeof schema>>({ 
    resolver: zodResolver(schema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setFormError(null);
    clearErrors();
    
    try {
      const res = await fetch("/api/auth/register", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify(data) 
      });
      
      if (res.ok) {
        window.location.href = "/sign-in";
        return;
      }
      
      const errorData = await res.json();
      if (errorData.details && Array.isArray(errorData.details)) {
        // Only show the first error to keep the UI clean
        const firstError = errorData.details[0];
        setError(firstError.field as any, { 
          type: 'server', 
          message: firstError.message 
        });
      } else {
        setFormError(errorData.error || 'An error occurred. Please try again.');
      }
    } catch (error) {
      setFormError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md bg-white/10 backdrop-blur rounded-xl p-6 shadow-2xl ring-1 ring-white/20">
        <h1 className="text-2xl font-semibold mb-1">Create account</h1>
        <p className="text-sm text-white/70 mb-6">Join and get started</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input 
              {...register("name")} 
              placeholder="Name" 
              className={`w-full rounded-md bg-white/10 px-3 py-2 outline-none focus:ring-2 ${
                errors.name ? 'ring-red-400' : 'ring-indigo-400'
              }`} 
            />
            {errors.name && (
              <p className="text-red-300 text-sm mt-1">
                {errors.name.message}
              </p>
            )}
          </div>
          <div>
            <input 
              {...register("email")} 
              placeholder="Email" 
              className={`w-full rounded-md bg-white/10 px-3 py-2 outline-none focus:ring-2 ${
                errors.email ? 'ring-red-400' : 'ring-indigo-400'
              }`} 
            />
            {errors.email && (
              <p className="text-red-300 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"} 
              {...register("password")} 
              placeholder="Password" 
              className={`w-full rounded-md bg-white/10 px-3 py-2 pr-16 outline-none focus:ring-2 ${
                errors.password ? 'ring-red-400' : 'ring-indigo-400'
              }`} 
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            {errors.password && (
              <p className="text-red-300 text-sm mt-1">
                {errors.password.message}
              </p>
            )}
          </div>
          {formError && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-sm p-3 rounded-md">
              {formError}
            </div>
          )}
          <button 
            disabled={loading} 
            className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-400 transition-colors rounded-md py-2 font-medium"
          >
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
        <div className="text-sm mt-4">
          <Link href="/sign-in" className="text-indigo-300 hover:underline">Already have an account? Sign in</Link>
        </div>
      </motion.div>
    </div>
  );
}
