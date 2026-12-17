"use client";

import { WifiOff } from "lucide-react";

import { useOnlineStatus } from "@/hooks/use-online-status";
import { useServiceWorker } from "@/hooks/use-service-worker";

export default function OfflineIndicator() {
  useServiceWorker();
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-amber-400 px-4 py-2 text-center text-sm font-medium text-amber-950 shadow-sm"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      Offline. Showing your last saved balances. Reconnect to see individual
      transactions.
    </div>
  );
}
