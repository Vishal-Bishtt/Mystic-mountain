import React from "react";
import Link from "next/link";
import { LoginForm } from "@/components/forms/AuthForms";

export const metadata = {
  title: "Guest Portal Login | Mystic Mountain",
  description: "Sign in to manage your resort bookings and luxury profile preferences.",
};

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <h1 className="font-display text-2xl md:text-3xl font-light text-foreground uppercase tracking-wider">
          Guest Portal Sign In
        </h1>
        <p className="text-xs text-muted-foreground font-light">
          Access your five-star mountain chalet reservations and guest privileges.
        </p>
      </div>

      {/* Login Credentials Form */}
      <LoginForm />

      <div className="text-center lg:text-left pt-2 border-t border-border/30 text-xs text-muted-foreground space-y-2">
        <div className="flex justify-between items-center px-1">
          <Link href="/forgot-password" className="hover:text-primary hover:underline underline-offset-2">
            Forgot Password?
          </Link>
          <Link href="/register" className="hover:text-primary hover:underline underline-offset-2 font-medium">
            Create Profile &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
