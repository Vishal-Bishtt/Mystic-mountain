"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Compass, Menu, X, LogOut, ShieldCheck, Terminal } from "lucide-react";
import { adminDashboardNav } from "@/config/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Simple loading state
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-neutral-400 font-sans">
        <Compass className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-xs uppercase tracking-widest">Loading Admin Portal...</p>
      </div>
    );
  }

  // Admin access guard check
  const isAdmin = session?.user?.role === "admin";
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-center p-6">
        <div className="max-w-md space-y-6">
          <div className="h-16 w-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto text-destructive border border-destructive/20">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl text-neutral-100 uppercase tracking-widest">
            Access Denied
          </h1>
          <p className="text-sm text-neutral-500 font-light">
            Your current credentials do not grant access to the Mystic Mountain administrative platform. Please contact the IT resort administrator or sign in with an authorized account.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest px-6 py-3 rounded transition-colors w-full sm:w-auto"
            >
              Sign In Admin
            </Link>
            <Link
              href="/"
              className="border border-white/10 text-neutral-300 hover:bg-white/5 text-xs uppercase tracking-widest px-6 py-3 rounded transition-colors w-full sm:w-auto"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-neutral-950 text-neutral-100 font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-neutral-900 border-r border-white/5 p-6 space-y-8 shrink-0">
        <Link href="/" className="flex items-center space-x-2 text-primary">
          <Compass className="h-5 w-5" />
          <span className="font-display text-sm font-medium tracking-widest uppercase text-primary-foreground">
            Mystic Admin
          </span>
        </Link>

        {/* System status display */}
        <div className="bg-neutral-950/60 border border-white/5 rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2 text-emerald-400">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] uppercase tracking-wider font-semibold">Resort Systems Live</span>
          </div>
          <p className="text-[9px] text-neutral-500 leading-tight">
            Active connections to PMS & Payments gateways operational.
          </p>
        </div>

        {/* Navigation links */}
        <nav className="flex-grow flex flex-col space-y-1">
          {adminDashboardNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-xs uppercase tracking-wider transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-neutral-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout button */}
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center space-x-3 px-4 py-3 rounded-lg text-xs uppercase tracking-wider text-destructive hover:bg-destructive/10 transition-colors w-full text-left"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Log Out</span>
        </button>
      </aside>

      {/* Main Column */}
      <div className="flex-grow flex flex-col min-w-0">
        {/* Mobile Header Bar */}
        <header className="flex md:hidden items-center justify-between px-6 py-4 bg-neutral-900 border-b border-white/5">
          <Link href="/" className="flex items-center space-x-2 text-primary">
            <Compass className="h-5 w-5" />
            <span className="font-display text-sm font-medium tracking-widest uppercase">
              Mystic Admin
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-neutral-100"
            aria-label="Toggle admin sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile Drawer Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Side sheet */}
            <aside className="relative z-10 w-64 bg-neutral-900 border-r border-white/5 p-6 flex flex-col justify-between h-full text-neutral-100">
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-medium tracking-widest text-primary uppercase">
                    Admin Portal
                  </span>
                  <button onClick={() => setSidebarOpen(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex flex-col space-y-1">
                  {adminDashboardNav.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-xs uppercase tracking-wider transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "text-neutral-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center space-x-3 px-4 py-3 rounded-lg text-xs uppercase tracking-wider text-destructive hover:bg-destructive/10 transition-colors w-full text-left"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Log Out</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-grow p-6 md:p-12 overflow-y-auto max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
