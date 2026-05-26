import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  className?: string;
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        "bg-card border border-border/40 rounded-lg p-6 shadow-sm flex items-center justify-between",
        className
      )}
    >
      <div className="space-y-2">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
          {title}
        </span>
        <h3 className="font-display text-3xl font-light text-foreground">{value}</h3>
        {description && <p className="text-[10px] text-muted-foreground">{description}</p>}
        {trend && (
          <p
            className={cn(
              "text-[10px] font-medium uppercase tracking-wider",
              trend.positive ? "text-emerald-500" : "text-rose-500"
            )}
          >
            {trend.value} compared to last month
          </p>
        )}
      </div>

      {Icon && (
        <div className="h-12 w-12 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary shrink-0">
          <Icon className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}
export default StatsCard;
