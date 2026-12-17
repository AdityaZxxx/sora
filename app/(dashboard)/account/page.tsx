import { HydrationBoundary } from "@tanstack/react-query";
import { type Metadata } from "next";
import { notFound } from "next/navigation";

import { devDataModeFromHeaders } from "@/lib/dev-fixtures";
import {
  hydrationStateFor,
  seedContextFor,
  seededReads,
} from "@/lib/seeded-reads";
import { requireWallet } from "@/lib/wallet";

import AccountSettingsClient from "./_components/AccountSettingsClient";

export const metadata: Metadata = {
  title: "Account Settings",
  description: "Your profile, authentication, appearance and agent access.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AccountPage() {
  const result = await requireWallet();
  if (!result) {
    notFound();
  }

  const ctx = seedContextFor(
    result.wallet.id,
    result.session.user.id,
    undefined,
    await devDataModeFromHeaders(),
  );
  const [walletRoles, apiTokens] = await Promise.all([
    seededReads.walletRoles.read(ctx),
    seededReads.apiTokens.read(ctx),
  ]);
  const state = await hydrationStateFor(["walletRoles", "apiTokens"], ctx, {
    walletRoles,
    apiTokens,
  });

  return (
    <HydrationBoundary state={state}>
      <AccountSettingsClient />
    </HydrationBoundary>
  );
}
