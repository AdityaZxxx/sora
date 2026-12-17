"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PendingContent({
  pending,
  idle,
  busy,
}: {
  pending: boolean;
  idle: ReactNode;
  busy: ReactNode;
}) {
  return (
    <span className="grid">
      <span
        aria-hidden={pending || undefined}
        className={cn(
          "col-start-1 row-start-1 inline-flex items-center justify-center gap-2",
          pending && "invisible",
        )}
      >
        {idle}
      </span>
      <span
        aria-hidden={!pending || undefined}
        className={cn(
          "col-start-1 row-start-1 inline-flex items-center justify-center gap-2",
          !pending && "invisible",
        )}
      >
        {busy}
      </span>
    </span>
  );
}
