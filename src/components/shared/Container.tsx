import React from "react";
import { cn } from "@/lib/utils";

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  clean?: boolean;
}

export function Container({ children, className, clean = false, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        !clean && "max-w-7xl mx-auto px-6 md:px-12 w-full",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
export default Container;
