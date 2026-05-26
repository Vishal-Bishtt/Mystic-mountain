"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

// Form schemas
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Invalid credentials. Try admin@mysticmountain.com / luxuryadmin123");
      } else {
        toast.success("Welcome back to Mystic Mountain!");
        router.push("/profile");
        router.refresh();
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URL || "/profile" });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Email Address
          </label>
          <input
            type="email"
            {...register("email")}
            className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
            placeholder="email@example.com"
          />
          {errors.email && (
            <p className="text-[10px] text-rose-500 font-medium">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Password
            </label>
          </div>
          <input
            type="password"
            {...register("password")}
            className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
            placeholder="••••••••"
          />
          {errors.password && (
            <p className="text-[10px] text-rose-500 font-medium">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground text-xs uppercase tracking-widest font-semibold py-3 rounded flex items-center justify-center space-x-2 transition-colors mt-6"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Sign In</span>
        </button>
      </form>

      <div className="relative my-6 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/50"></div>
        </div>
        <span className="relative bg-background px-3 text-[10px] uppercase tracking-wider text-muted-foreground">
          Or Continue With
        </span>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        className="w-full border border-border/60 hover:bg-muted/40 text-foreground text-xs uppercase tracking-widest font-semibold py-3 rounded flex items-center justify-center space-x-2.5 transition-colors"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path
            fill="#EA4335"
            d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745.864 15.064 0 12 0 7.355 0 3.39 2.673 1.482 6.573l3.784 3.192Z"
          />
          <path
            fill="#4285F4"
            d="M23.49 12.275c0-.868-.077-1.705-.223-2.509H12v4.805h6.445c-.277 1.482-1.12 2.74-2.38 3.586l3.73 2.89c2.182-2.01 3.7-4.973 3.7-8.772Z"
          />
          <path
            fill="#FBBC05"
            d="M5.266 14.235A7.042 7.042 0 0 1 4.909 12c0-.795.136-1.559.357-2.235L1.482 6.573A11.968 11.968 0 0 0 0 12c0 1.95.464 3.79 1.286 5.427l3.98-3.192Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.955-1.077 7.94-2.923l-3.73-2.89c-1.036.695-2.364 1.105-4.21 1.105-3.264 0-6.027-2.205-7.01-5.177L1.173 17.31A11.967 11.967 0 0 0 12 24Z"
          />
        </svg>
        <span>Google Account</span>
      </button>
    </div>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        toast.error(result.message || "Registration failed. Please try again.");
      } else {
        toast.success("Account created successfully. Please login.");
        router.push("/login");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URL || "/profile" });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Your Name
          </label>
          <input
            type="text"
            {...register("name")}
            className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
            placeholder="John Doe"
          />
          {errors.name && (
            <p className="text-[10px] text-rose-500 font-medium">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Email Address
          </label>
          <input
            type="email"
            {...register("email")}
            className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
            placeholder="email@example.com"
          />
          {errors.email && (
            <p className="text-[10px] text-rose-500 font-medium">{errors.email.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Password
            </label>
            <input
              type="password"
              {...register("password")}
              className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-[10px] text-rose-500 font-medium">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword")}
              className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
              placeholder="••••••••"
            />
            {errors.confirmPassword && (
              <p className="text-[10px] text-rose-500 font-medium">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground text-xs uppercase tracking-widest font-semibold py-3 rounded flex items-center justify-center space-x-2 transition-colors mt-6"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Create Account</span>
        </button>
      </form>

      <div className="relative my-6 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/50"></div>
        </div>
        <span className="relative bg-background px-3 text-[10px] uppercase tracking-wider text-muted-foreground">
          Or Continue With
        </span>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        className="w-full border border-border/60 hover:bg-muted/40 text-foreground text-xs uppercase tracking-widest font-semibold py-3 rounded flex items-center justify-center space-x-2.5 transition-colors"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path
            fill="#EA4335"
            d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745.864 15.064 0 12 0 7.355 0 3.39 2.673 1.482 6.573l3.784 3.192Z"
          />
          <path
            fill="#4285F4"
            d="M23.49 12.275c0-.868-.077-1.705-.223-2.509H12v4.805h6.445c-.277 1.482-1.12 2.74-2.38 3.586l3.73 2.89c2.182-2.01 3.7-4.973 3.7-8.772Z"
          />
          <path
            fill="#FBBC05"
            d="M5.266 14.235A7.042 7.042 0 0 1 4.909 12c0-.795.136-1.559.357-2.235L1.482 6.573A11.968 11.968 0 0 0 0 12c0 1.95.464 3.79 1.286 5.427l3.98-3.192Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.955-1.077 7.94-2.923l-3.73-2.89c-1.036.695-2.364 1.105-4.21 1.105-3.264 0-6.027-2.205-7.01-5.177L1.173 17.31A11.967 11.967 0 0 0 12 24Z"
          />
        </svg>
        <span>Google Account</span>
      </button>
    </div>
  );
}
