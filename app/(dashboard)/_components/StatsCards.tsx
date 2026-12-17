"use client";
import type { ReactNode } from "react";

import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useState } from "react";

import AnimatedNumber from "@/components/AnimatedNumber";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBalanceStats } from "@/hooks/use-balance-stats";
import { DEFAULT_CURRENCY } from "@/lib/constants";
import { getNumberFlowCurrencyProps } from "@/lib/helpers";
import { moneyNumber, toMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

interface Props {
  walletId: string;
  from: Date;
  to: Date;
  currency: string | null;
}

const StatsCards = ({ walletId, from, to, currency }: Props) => {
  const { data, isPending } = useBalanceStats(walletId, from, to);

  const currencyFlow = getNumberFlowCurrencyProps(currency ?? DEFAULT_CURRENCY);

  if (isPending) {
    return <Skeleton className="h-32 w-full" />;
  }

  const { income = "0", expense = "0", net = "0" } = data ?? {};

  return (
    <div className="space-y-4">
      <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
        <StatCard
          className="md:order-1"
          currencyFlow={currencyFlow}
          value={moneyNumber(income)}
          title="Income"
          trend="up"
          icon={
            <div className="flex items-center justify-center rounded-lg bg-income-soft p-2 md:p-3">
              <TrendingUp className="size-5 text-income-foreground md:size-6" />
            </div>
          }
        />
        <StatCard
          className="md:order-2"
          currencyFlow={currencyFlow}
          value={moneyNumber(expense)}
          title="Expense"
          trend="down"
          icon={
            <div className="flex items-center justify-center rounded-lg bg-expense-soft p-2 md:p-3">
              <TrendingDown className="size-5 text-expense-foreground md:size-6" />
            </div>
          }
        />
        <StatCard
          className="order-first col-span-2 md:order-3 md:col-span-1"
          currencyFlow={currencyFlow}
          value={moneyNumber(net)}
          title="Balance"
          trend={toMoney(net).gte(0) ? "up" : "down"}
          icon={
            <div className="flex items-center justify-center rounded-lg bg-primary/10 p-2 md:p-3">
              <Wallet className="size-5 text-primary md:size-6" />
            </div>
          }
        />
      </div>
    </div>
  );
};

export default StatsCards;

interface StatCardProps {
  currencyFlow: ReturnType<typeof getNumberFlowCurrencyProps>;
  value: number;
  title: string;
  icon: ReactNode;
  trend?: "up" | "down";
  className?: string;
}

function StatCard({
  currencyFlow,
  value,
  title,
  icon,
  trend,
  className,
}: StatCardProps) {
  const trendColor =
    trend === "up" ? "text-income-foreground" : "text-expense-foreground";
  const trendBg = trend === "up" ? "bg-income-soft" : "bg-expense-soft";

  const [today] = useState(() => new Date());

  return (
    <Card className={cn("flex h-full flex-col p-3.5 md:p-6", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          {icon}
          <span className="text-xs font-medium text-muted-foreground sm:text-sm">
            {title}
          </span>
        </div>
        {trend && (
          <span
            className={`hidden shrink-0 rounded-full px-2 py-1 text-xs sm:inline-flex ${trendBg} ${trendColor}`}
          >
            {trend === "up" ? "+" : "-"}
          </span>
        )}
      </div>

      <div className="mt-3 md:mt-4">
        <AnimatedNumber
          value={value}
          {...currencyFlow}
          className="text-base font-semibold text-foreground tabular-nums min-[380px]:text-lg md:text-xl"
        />
      </div>

      <div className="mt-1.5 text-xs text-muted-foreground md:mt-2">
        {today.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </div>
    </Card>
  );
}
