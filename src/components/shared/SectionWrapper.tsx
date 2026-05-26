import React from "react";
import { cn } from "@/lib/utils";

interface SectionWrapperProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  bg?: "default" | "muted" | "dark" | "cream";
}

export function SectionWrapper({
  children,
  className,
  bg = "default",
  ...props
}: SectionWrapperProps) {
  const bgClasses = {
    default: "bg-background text-foreground",
    muted: "bg-muted/30 text-foreground",
    dark: "bg-neutral-900 text-neutral-100 dark:bg-neutral-950",
    cream: "bg-amber-50/30 dark:bg-neutral-900/20 text-foreground",
  };

  return (
    <section
      className={cn("py-16 md:py-24 overflow-hidden relative", bgClasses[bg], className)}
      {...props}
    >
      {children}
    </section>
  );
}
export default SectionWrapper;
