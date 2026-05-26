"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    // Mock Recovery submission
    setTimeout(() => {
      setLoading(false);
      toast.success("Verification link transmitted. Please check your spam folder if it does not arrive.");
      setEmail("");
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <h1 className="font-display text-2xl md:text-3xl font-light text-foreground uppercase tracking-wider">
          Recover Password
        </h1>
        <p className="text-xs text-muted-foreground font-light">
          Enter your registered email address below, and we will transmit a verification reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-muted/40 border border-border/50 rounded p-2.5 text-xs text-foreground focus:border-primary focus:ring-0 outline-none transition-colors"
            placeholder="email@example.com"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground text-xs uppercase tracking-widest font-semibold py-3 rounded flex items-center justify-center space-x-2 transition-colors mt-6"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Send Recovery Link</span>
        </button>
      </form>

      <div className="text-center lg:text-left pt-2 border-t border-border/30 text-xs text-muted-foreground">
        <Link href="/login" className="hover:text-primary hover:underline underline-offset-2">
          &larr; Back to Sign In
        </Link>
      </div>
    </div>
  );
}
