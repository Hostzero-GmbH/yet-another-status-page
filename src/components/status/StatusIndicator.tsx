"use client";

import { cn } from "@/lib/utils";
import { useLabels } from "./LabelsProvider";

import type { ServiceStatus } from "@/core/status";

export type { ServiceStatus };

interface StatusIndicatorProps {
  status: ServiceStatus;
  showLabel?: boolean;
  size?: "sm" | "md";
}

const statusConfig = {
  operational: {
    dotClass: "bg-status-operational",
    textClass: "text-status-operational",
  },
  degraded: {
    dotClass: "bg-status-degraded",
    textClass: "text-status-degraded",
  },
  partial: {
    dotClass: "bg-status-partial",
    textClass: "text-status-partial",
  },
  major: {
    dotClass: "bg-status-major",
    textClass: "text-status-major",
  },
  maintenance: {
    dotClass: "bg-status-maintenance",
    textClass: "text-status-maintenance",
  },
};

export function StatusIndicator({ status, showLabel = true, size = "md" }: StatusIndicatorProps) {
  const config = statusConfig[status];
  const labels = useLabels().service;

  return (
    <div className="flex items-center gap-2">
      {showLabel && (
        <span className={cn("font-medium", config.textClass, size === "sm" ? "text-xs" : "text-sm")}>
          {labels[status]}
        </span>
      )}
      <span
        className={cn(
          "rounded-full status-pulse",
          config.dotClass,
          size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5"
        )}
      />
    </div>
  );
}
