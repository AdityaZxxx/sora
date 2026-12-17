"use client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDownRight, ArrowUpRight, Users } from "lucide-react";

import AnimatedNumber from "@/components/AnimatedNumber";
import { Card } from "@/components/ui/card";
import { useActiveWallet } from "@/hooks/use-wallets";
import { QUERY_STALE_TIME, DEFAULT_CURRENCY } from "@/lib/constants";
import { fetchReadJson } from "@/lib/fetch-json";
import {
  getFormatterForCurrency,
  getNumberFlowCurrencyProps,
} from "@/lib/helpers";
import { moneyNumber, toMoney } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

import { type GetSharedSpendingResponseType } from "../../api/stats/shared-spending/route";

interface Props {
  currency: string | null;
}

const SharedSpendingCard = ({ currency }: Props) => {
  const { data: wallets } = useActiveWallet();
  const walletId = wallets?.active.id ?? "";
  const { data: spending } = useSuspenseQuery<GetSharedSpendingResponseType>({
    queryKey: queryKeys.sharedSpending(walletId),
    queryFn: () =>
      fetchReadJson<GetSharedSpendingResponseType>(
        "/api/stats/shared-spending",
        "Failed to fetch shared spending",
      ),
    staleTime: QUERY_STALE_TIME,
    refetchOnWindowFocus: true,
  });

  const formatter = getFormatterForCurrency(currency ?? DEFAULT_CURRENCY);
  const currencyFlow = getNumberFlowCurrencyProps(currency ?? DEFAULT_CURRENCY);

  const { thisMonth = "0", lastMonth = "0" } = spending;
  const difference = toMoney(thisMonth).minus(lastMonth);
  const isZero = difference.isZero();
  const isUp = difference.gt(0);
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="section">
      <Card className="w-full p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex shrink-0 items-center justify-center rounded-lg bg-primary/10 p-3">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-muted-foreground">
                Shared spending this month
              </p>
              <AnimatedNumber
                value={moneyNumber(thisMonth)}
                {...currencyFlow}
                className="text-lg font-semibold text-foreground tabular-nums sm:text-xl"
              />
            </div>
          </div>
          <div
            className={cn(
              "flex min-w-0 items-start gap-1 text-sm sm:items-center",
              isZero
                ? "text-muted-foreground"
                : isUp
                  ? "text-expense-foreground"
                  : "text-income-foreground",
            )}
          >
            {isZero ? (
              <span className="tabular-nums">
                Same as last month ({formatter.format(moneyNumber(lastMonth))})
              </span>
            ) : (
              <>
                <TrendIcon
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0"
                />
                <span className="min-w-0 wrap-anywhere tabular-nums">
                  {formatter.format(moneyNumber(difference.abs()))}{" "}
                  {isUp ? "more" : "less"} than last month (
                  {formatter.format(moneyNumber(lastMonth))})
                </span>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SharedSpendingCard;
