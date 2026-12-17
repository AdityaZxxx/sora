import type { DevDataMode } from "@/lib/dev-data-mode";
import type { ReactNode } from "react";

import { HydrationBoundary } from "@tanstack/react-query";
import { cacheLife } from "next/cache";

import Navbar from "@/components/Navbar";
import OfflineSnapshotSync from "@/components/OfflineSnapshotSync";
import { SeededSessionProvider } from "@/components/providers/SessionProvider";
import WalletEvents from "@/components/WalletEvents";
import {
  hydrationStateFor,
  seedContextFor,
  seededReads,
} from "@/lib/seeded-reads";
import { requireWallet } from "@/lib/wallet";

const SeededDashboardShell = async ({
  children,
  dataMode,
}: {
  children: ReactNode;
  dataMode: DevDataMode;
}) => {
  "use cache: private";
  cacheLife({ stale: 300 });

  const result = await requireWallet();
  if (!result) {
    return (
      <SeededSessionProvider session={null}>
        <Navbar />
        {children}
      </SeededSessionProvider>
    );
  }

  const walletId = result.wallet.id;
  const ctx = seedContextFor(
    walletId,
    result.session.user.id,
    undefined,
    dataMode,
  );
  const [wallets, notifications, walletMembers] = await Promise.all([
    seededReads.wallets.read(ctx),
    seededReads.notifications.read(ctx),
    seededReads.walletMembers.read(ctx),
  ]);

  const state = await hydrationStateFor(
    ["wallets", "notifications", "walletMembers"],
    ctx,
    { wallets, notifications, walletMembers },
  );

  return (
    <SeededSessionProvider session={result.session}>
      <HydrationBoundary state={state}>
        <Navbar />
        {children}
        <OfflineSnapshotSync />
        <WalletEvents />
      </HydrationBoundary>
    </SeededSessionProvider>
  );
};

export default SeededDashboardShell;
