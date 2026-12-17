"use client";

import type { SettlementRow } from "@/lib/settlements";

import { useQuery } from "@tanstack/react-query";
import { Handshake } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveWallet } from "@/hooks/use-wallets";
import { DEFAULT_CURRENCY, QUERY_STALE_TIME } from "@/lib/constants";
import { fetchReadJson } from "@/lib/fetch-json";
import { getFormatterForCurrency } from "@/lib/helpers";
import { moneyNumber } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";

export default function Settlements({ currency }: { currency: string | null }) {
  const formatter = getFormatterForCurrency(currency ?? DEFAULT_CURRENCY);
  const { data: wallets } = useActiveWallet();
  const walletId = wallets?.active.id ?? "";
  const { data: settlements = [], isLoading } = useQuery<SettlementRow[]>({
    queryKey: queryKeys.settlements(walletId),
    queryFn: () =>
      fetchReadJson<SettlementRow[]>(
        "/api/settlements",
        "Unable to load settlements. Refresh the page and try again.",
      ),
    staleTime: QUERY_STALE_TIME,
    refetchOnWindowFocus: true,
  });

  if (isLoading) {
    return <Skeleton className="section h-40 w-full" />;
  }
  if (settlements.length === 0) return null;

  return (
    <section className="section">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Settlements</CardTitle>
          <CardDescription>
            Payments members made outside Sora. Only the two involved members
            see the amount.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {settlements.map((settlement) => (
              <div
                key={settlement.id}
                className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
              >
                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                  <Handshake
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground sm:mt-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium wrap-anywhere">
                      {!settlement.isParty ? (
                        "A settlement was recorded"
                      ) : settlement.isPayer ? (
                        <>
                          You paid <bdi>{settlement.receiverName}</bdi>
                        </>
                      ) : (
                        <>
                          <bdi>{settlement.payerName}</bdi> paid you
                        </>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(settlement.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {settlement.isParty && settlement.amount !== null && (
                  <span className="shrink-0 text-sm font-semibold whitespace-nowrap tabular-nums">
                    {formatter.format(moneyNumber(settlement.amount))}
                  </span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
