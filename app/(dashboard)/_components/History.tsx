"use client";
import type { HistoryChartRow, SeriesKey } from "./HistoryChart";
import type { Period, Timeframe } from "@/lib/types";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChartNoAxesColumn } from "lucide-react";
import dynamic from "next/dynamic";
import { Suspense, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EmptyState from "@/components/ui/empty-state";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { QUERY_STALE_TIME, DEFAULT_CURRENCY } from "@/lib/constants";
import { fetchReadJson } from "@/lib/fetch-json";
import { getFormatterForCurrency } from "@/lib/helpers";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

import HistoryPeriodSelector from "./HistoryPeriodSelector";

const HistoryChart = dynamic(() => import("./HistoryChart"), {
  ssr: false,
  loading: () => <Skeleton className="h-[300px] w-full" />,
});

function HistoryLegend({
  hidden,
  onToggle,
}: {
  hidden: ReadonlySet<SeriesKey>;
  onToggle: (key: SeriesKey) => void;
}) {
  const items = [
    {
      key: "income" as const,
      label: "Income",
      swatch: "bg-income",
    },
    {
      key: "expense" as const,
      label: "Expense",
      swatch: "bg-expense",
    },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3">
      {items.map(({ key, label, swatch }) => {
        const isHidden = hidden.has(key);
        return (
          <button
            key={key}
            type="button"
            onClick={() => onToggle(key)}
            aria-pressed={!isHidden}
            aria-label={isHidden ? `Show ${label}` : `Hide ${label}`}
            className={cn(
              "flex h-9 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground transition-[color,background-color,opacity] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset active:bg-accent active:text-foreground hover-capable:hover:bg-accent hover-capable:hover:text-foreground",
              isHidden && "opacity-40",
            )}
          >
            <span
              aria-hidden="true"
              className={cn("h-3 w-3 shrink-0 rounded-[3px]", swatch)}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}

interface Props {
  walletId: string;
  currency: string | null;
  initialTimeframe: Timeframe;
  initialPeriod: Period;
}

const History = ({
  walletId,
  currency,
  initialTimeframe,
  initialPeriod,
}: Props) => {
  const [timeframe, setTimeframe] = useState<Timeframe>(initialTimeframe);
  const [hiddenSeries, setHiddenSeries] = useState<ReadonlySet<SeriesKey>>(
    () => new Set<SeriesKey>(),
  );
  const [period, setPeriod] = useState<Period>(initialPeriod);

  const formatter = getFormatterForCurrency(currency ?? DEFAULT_CURRENCY);

  return (
    <div className="section">
      <Card className="col-span-12">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">History</CardTitle>
            <div className="flex flex-wrap items-center justify-start gap-2">
              <HistoryPeriodSelector
                period={period}
                setPeriod={setPeriod}
                timeframe={timeframe}
                setTimeframe={setTimeframe}
              />
              <HistoryLegend
                hidden={hiddenSeries}
                onToggle={(key) =>
                  setHiddenSeries((prev) => {
                    const next = new Set(prev);
                    if (next.has(key)) {
                      next.delete(key);
                    } else {
                      next.add(key);
                    }
                    return next;
                  })
                }
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<Skeleton className="h-[300px] w-full" />}>
            <HistoryResults
              walletId={walletId}
              timeframe={timeframe}
              period={period}
              hidden={hiddenSeries}
              formatter={formatter}
            />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
};

const HistoryResults = ({
  walletId,
  timeframe,
  period,
  hidden,
  formatter,
}: {
  walletId: string;
  timeframe: Timeframe;
  period: Period;
  hidden: ReadonlySet<SeriesKey>;
  formatter: ReturnType<typeof getFormatterForCurrency>;
}) => {
  const { data, isPending } = useQuery<HistoryChartRow[]>({
    queryKey: queryKeys.overview.history(walletId, timeframe, period),
    queryFn: () =>
      fetchReadJson<HistoryChartRow[]>(
        "/api/history-data",
        "Failed to fetch history data",
        { params: { timeframe, year: period.year, month: period.month } },
      ),
    staleTime: QUERY_STALE_TIME,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
  });

  if (isPending) {
    return <Skeleton className="h-[300px] w-full" />;
  }

  const dataAvailable = Array.isArray(data) && data.length > 0;

  return dataAvailable ? (
    <ScrollArea
      className="h-[300px] w-full"
      viewportClassName="w-full overscroll-x-contain pb-3 md:pb-0"
      orientation="horizontal"
    >
      <div className="h-full min-w-0 pb-3 md:pb-0">
        <HistoryChart
          data={data as HistoryChartRow[]}
          timeframe={timeframe}
          formatter={formatter}
          hidden={hidden}
        />
      </div>
    </ScrollArea>
  ) : (
    <EmptyState
      icon={ChartNoAxesColumn}
      hint="No data for this period. Try a different period or add new transactions."
      className="min-h-[300px]"
    />
  );
};

export default History;
