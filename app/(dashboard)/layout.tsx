import type { ReactNode } from "react";

import { Suspense } from "react";

import DevDataToggle from "@/components/DevDataToggle";
import InstallPrompt from "@/components/InstallPrompt";
import NavbarFallback from "@/components/NavbarFallback";
import NewExpenseShortcut from "@/components/NewExpenseShortcut";
import OfflineIndicator from "@/components/OfflineIndicator";
import PendingSyncIndicator from "@/components/PendingSyncIndicator";
import { devDataModeFromHeaders } from "@/lib/dev-fixtures";

import SeededDashboardShell from "./_components/SeededDashboardShell";

const Layout = async ({ children }: { children: ReactNode }) => {
  const dataMode = await devDataModeFromHeaders();
  return (
    <div className="relative flex h-dvh w-full flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring focus:ring-inset"
      >
        Skip to content
      </a>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col pt-[env(safe-area-inset-top,0px)] *:pointer-events-auto">
        <OfflineIndicator />
        <PendingSyncIndicator />
      </div>
      <NewExpenseShortcut />
      <Suspense fallback={<NavbarFallback />}>
        <SeededDashboardShell dataMode={dataMode}>
          <main id="main-content" className="w-full flex-1">
            {children}
          </main>
        </SeededDashboardShell>
      </Suspense>
      <Suspense fallback={null}>
        <DevDataToggle />
      </Suspense>
      <InstallPrompt />
    </div>
  );
};

export default Layout;
