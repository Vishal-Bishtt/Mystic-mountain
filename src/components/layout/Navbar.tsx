"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, Sun, Moon, User as UserIcon, LogOut, Compass } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { mainNav } from "@/config/navigation";

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-background/80 border-b border-border/40 backdrop-blur-md py-4 shadow-sm"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2 group">
          <Compass className="h-6 w-6 text-primary transition-transform duration-700 group-hover:rotate-180" />
          <span className="font-display text-xl font-medium tracking-widest text-primary uppercase">
            Mystic Mountain
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-8">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-xs uppercase tracking-widest transition-colors hover:text-primary ${
                pathname === item.href
                  ? "text-primary font-medium"
                  : "text-muted-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="hidden lg:flex items-center space-x-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Auth Display / Actions */}
          {session ? (
            <div className="flex items-center space-x-3">
              <Link
                href={session.user.role === "admin" ? "/admin" : "/profile"}
                className="flex items-center space-x-2 text-xs uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors"
              >
                <UserIcon className="h-4 w-4 text-primary" />
                <span>{session.user.name || "My Portal"}</span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                href="/login"
                className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/stay"
                className="bg-primary hover:bg-primary/95 text-primary-foreground text-xs uppercase tracking-widest px-6 py-2.5 rounded-sm font-medium transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
              >
                Book Stay
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle Buttons */}
        <div className="flex items-center space-x-4 lg:hidden">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-foreground"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 top-[73px] z-30 bg-background/95 backdrop-blur-lg lg:hidden transition-all duration-300">
          <nav className="flex flex-col items-center justify-center space-y-8 h-[60vh] px-6">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`text-sm uppercase tracking-widest transition-colors hover:text-primary ${
                  pathname === item.href ? "text-primary font-medium" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}

            {session ? (
              <div className="flex flex-col items-center space-y-4 pt-4 border-t border-border w-full">
                <Link
                  href={session.user.role === "admin" ? "/admin" : "/profile"}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 text-sm uppercase tracking-wider text-primary"
                >
                  <UserIcon className="h-4 w-4" />
                  <span>{session.user.name}</span>
                </Link>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="flex items-center space-x-2 text-sm uppercase tracking-wider text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4 pt-4 border-t border-border w-full">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-sm uppercase tracking-widest text-muted-foreground hover:text-primary"
                >
                  Sign In
                </Link>
                <Link
                  href="/stay"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest py-3 rounded-sm font-medium transition-all"
                >
                  Book Stay
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
export default Navbar;
