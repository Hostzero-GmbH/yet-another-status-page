"use client";

import { useLabels } from "./LabelsProvider";
import { CheckCircle2, AlertTriangle, AlertCircle, XCircle, Wrench } from "lucide-react";

const legendItems = [
  { icon: CheckCircle2, status: "operational", colorClass: "text-status-operational" },
  { icon: AlertTriangle, status: "degraded", colorClass: "text-status-degraded" },
  { icon: AlertCircle, status: "partial", colorClass: "text-status-partial" },
  { icon: XCircle, status: "major", colorClass: "text-status-major" },
  { icon: Wrench, status: "maintenance", colorClass: "text-status-maintenance" },
] as const;

export function StatusLegend() {
  const labels = useLabels().service;
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
      {legendItems.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.status} className="flex items-center gap-1.5 min-w-0">
            <Icon className={`h-4 w-4 flex-shrink-0 ${item.colorClass}`} />
            <span className="truncate text-xs text-muted-foreground">{labels[item.status]}</span>
          </div>
        );
      })}
    </div>
  );
}
