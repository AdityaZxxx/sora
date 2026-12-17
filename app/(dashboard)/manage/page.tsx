import { HydrationBoundary } from "@tanstack/react-query";
import { type Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { devDataModeFromHeaders, fixtureWalletName } from "@/lib/dev-fixtures";
import {
  hydrationStateFor,
  seedContextFor,
  seededReads,
} from "@/lib/seeded-reads";
import { requireWallet } from "@/lib/wallet";

import ManagePageClient from "./_components/ManagePageClient";
import Loading from "./loading";

export const metadata: Metadata = {
  title: "Manage Settings",
  description:
    "Manage your account settings, default currency, and categories.",

  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

const ManagePage = async () => {
  return (
    <Suspense fallback={<Loading />}>
      <SeededManage />
    </Suspense>
  );
};

const SeededManage = async () => {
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
  const dataMode = ctx.dataMode;
  const [
    incomeCategories,
    expenseCategories,
    budgets,
    inviteLinks,
    formerMembers,
  ] = await Promise.all([
    seededReads.incomeCategories.read(ctx),
    seededReads.expenseCategories.read(ctx),
    seededReads.manageBudgets.read(ctx),
    seededReads.inviteLinks.read(ctx),
    seededReads.formerMembers.read(ctx),
  ]);

  const state = await hydrationStateFor(
    [
      "incomeCategories",
      "expenseCategories",
      "manageBudgets",
      "inviteLinks",
      "formerMembers",
    ],
    ctx,
    {
      incomeCategories,
      expenseCategories,
      manageBudgets: budgets,
      inviteLinks,
      formerMembers,
    },
  );

  return (
    <HydrationBoundary state={state}>
      <ManagePageClient
        wallet={{
          ...result.wallet,
          name: fixtureWalletName(dataMode, result.wallet.name),
        }}
      />
    </HydrationBoundary>
  );
};

export default ManagePage;
