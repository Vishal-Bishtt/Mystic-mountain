import React from "react";
import Link from "next/link";
import { RegisterForm } from "@/components/forms/AuthForms";

export const metadata = {
  title: "Create Guest Profile | Mystic Mountain",
  description: "Register for a guest profile to start booking luxury suites and wellness packages.",
};

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <h1 className="font-display text-2xl md:text-3xl font-light text-foreground uppercase tracking-wider">
          Create Guest Profile
        </h1>
        <p className="text-xs text-muted-foreground font-light">
          Register to review booking records and customize boutique experiences.
        </p>
      </div>

      {/* Registration Fields Form */}
      <RegisterForm />

      <div className="text-center lg:text-left pt-2 border-t border-border/30 text-xs text-muted-foreground">
        <span>Already have a profile? </span>
        <Link href="/login" className="hover:text-primary hover:underline underline-offset-2 font-medium">
          Sign In Here &rarr;
        </Link>
      </div>
    </div>
  );
}
