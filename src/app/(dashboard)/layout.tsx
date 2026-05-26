"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Compass, Menu, X, LogOut, User as UserIcon } from "lucide-react";
import { userDashboardNav } from "@/config/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border/50 p-6 space-y-8 shrink-0">
        <Link href="/" className="flex items-center space-x-2 text-primary">
          <Compass className="h-5 w-5" />
          <span className="font-display text-sm font-medium tracking-widest uppercase">
            Mystic Mountain
          </span>
        </Link>

        {/* Guest Summary Card */}
        <div className="bg-muted/40 border border-border/40 rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
              <UserIcon className="h-4 w-4 text-primary" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold truncate">
                {session?.user?.name || "Resort Guest"}
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                {session?.user?.email || "guest@mystic.com"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-grow flex flex-col space-y-1">
          {userDashboardNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-xs uppercase tracking-wider transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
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
        <header className="flex md:hidden items-center justify-between px-6 py-4 bg-card border-b border-border/50">
          <Link href="/" className="flex items-center space-x-2 text-primary">
            <Compass className="h-5 w-5" />
            <span className="font-display text-sm font-medium tracking-widest uppercase">
              Mystic Mountain
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-foreground"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile Drawer Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Side sheet */}
            <aside className="relative z-10 w-64 bg-card border-r border-border/50 p-6 flex flex-col justify-between h-full">
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-medium tracking-widest text-primary uppercase">
                    Guest Portal
                  </span>
                  <button onClick={() => setSidebarOpen(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex flex-col space-y-1">
                  {userDashboardNav.map((item) => {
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
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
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
        <main className="flex-grow p-6 md:p-12 overflow-y-auto max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
