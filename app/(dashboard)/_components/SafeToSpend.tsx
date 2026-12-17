"use client";
import type { BudgetWithProgress } from "@/lib/budgets";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Wallet } from "lucide-react";

import AnimatedNumber from "@/components/AnimatedNumber";
import AddIconButton from "@/components/ui/add-icon-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import EmptyState from "@/components/ui/empty-state";
import { useActiveWallet } from "@/hooks/use-wallets";
import { QUERY_STALE_TIME, DEFAULT_CURRENCY } from "@/lib/constants";
import { fetchReadJson } from "@/lib/fetch-json";
import { getNumberFlowCurrencyProps } from "@/lib/helpers";
import { moneyNumber } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";

import BudgetDialog from "../manage/_components/BudgetDialog";

interface Props {
  currency: string | null;
}

const SafeToSpend = ({ currency }: Props) => {
  const currencyFlow = getNumberFlowCurrencyProps(currency ?? DEFAULT_CURRENCY);
  const { data: wallets } = useActiveWallet();
  const walletId = wallets?.active.id ?? "";

  const { data: budgets = [] } = useSuspenseQuery({
    queryKey: queryKeys.budgets(walletId),
    queryFn: () =>
      fetchReadJson<BudgetWithProgress[]>(
        "/api/budgets",
        "Unable to load the budgets. Refresh the page and try again.",
      ),
    staleTime: QUERY_STALE_TIME,
    refetchOnWindowFocus: true,
  });

  const { data: safeToSpend = "0" } = useSuspenseQuery<string>({
    queryKey: queryKeys.safeToSpend(walletId),
    queryFn: () =>
      fetchReadJson<string>(
        "/api/stats/safe-to-spend",
        "Unable to load the safe to spend amount. Refresh the page and try again.",
      ),
    staleTime: QUERY_STALE_TIME,
    refetchOnWindowFocus: true,
  });

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-lg">Safe to spend</CardTitle>
            <CardDescription>
              Left across your budgets this month
            </CardDescription>
          </div>
          {budgets.length === 0 ? (
            <BudgetDialog trigger={<AddIconButton label="Create a budget" />} />
          ) : undefined}
        </div>
      </CardHeader>
      {budgets.length === 0 ? (
        <CardContent>
          <EmptyState
            icon={Wallet}
            hint="Set your first budget and this figure tells you what is safe to spend."
          />
        </CardContent>
      ) : (
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <div className="w-fit shrink-0 rounded-full bg-income-soft p-3">
                <Wallet
                  aria-hidden="true"
                  className="h-6 w-6 text-income-foreground"
                />
              </div>
              <div className="min-w-0">
                <AnimatedNumber
                  value={moneyNumber(safeToSpend)}
                  {...currencyFlow}
                  className="text-xl font-semibold tracking-tight tabular-nums sm:text-3xl"
                />
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default SafeToSpend;
