"use client";

import { createContext, useContext, type ReactNode } from "react";
import { labelDefaults, type StatusLabels } from "@/core/labels";

const LabelsContext = createContext<StatusLabels>(labelDefaults);

/** Makes the status names from Site Settings available to every status component. */
export function LabelsProvider({ labels, children }: { labels: StatusLabels; children: ReactNode }) {
  return <LabelsContext.Provider value={labels}>{children}</LabelsContext.Provider>;
}

export function useLabels(): StatusLabels {
  return useContext(LabelsContext);
}
