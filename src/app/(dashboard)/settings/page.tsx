"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Mail, Lock } from "lucide-react";

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [smsOpt, setSmsOpt] = useState(true);
  const [emailOpt, setEmailOpt] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Guest preferences saved successfully.");
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-fade-in text-foreground">
      <div className="space-y-2">
        <h1 className="font-display text-2xl md:text-3xl font-light text-foreground uppercase tracking-wider">
          Portal Settings
        </h1>
        <p className="text-xs text-muted-foreground font-light">
          Manage concierge notifications and account privacy preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Contact Preferences */}
        <div className="bg-card border border-border/40 rounded-xl p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-light text-foreground border-b border-border/20 pb-3 flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Concierge Communications
          </h3>
          <div className="space-y-4 text-xs font-light text-muted-foreground">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={smsOpt}
                onChange={() => setSmsOpt(!smsOpt)}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary h-4 w-4 bg-background"
              />
              <div>
                <span className="font-semibold text-foreground block">SMS Guest Alert Notifications</span>
                <span>Send checking guidelines and butler scheduling messages directly to my cellular device.</span>
              </div>
            </label>
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={emailOpt}
                onChange={() => setEmailOpt(!emailOpt)}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary h-4 w-4 bg-background"
              />
              <div>
                <span className="font-semibold text-foreground block">Email Invoices & Details</span>
                <span>Transmit reservation invoices and exclusive resort menu options directly to my email box.</span>
              </div>
            </label>
          </div>
        </div>

        {/* Change password */}
        <div className="bg-card border border-border/40 rounded-xl p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-light text-foreground border-b border-border/20 pb-3 flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            Access Credentials
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="block font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">Current Password</span>
              <input type="password" placeholder="••••••••" className="w-full bg-background border border-border/50 rounded p-2.5 outline-none" />
            </div>
            <div className="space-y-1">
              <span className="block font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">New Password</span>
              <input type="password" placeholder="••••••••" className="w-full bg-background border border-border/50 rounded p-2.5 outline-none" />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground text-xs uppercase tracking-widest font-semibold px-8 py-3.5 rounded flex items-center justify-center space-x-2 transition-colors shadow-lg shadow-primary/10"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Save Changes</span>
        </button>
      </form>
    </div>
  );
}
