import type { DevDataMode } from "@/lib/dev-data-mode";
import type { Period, Timeframe } from "@/lib/types";
import type { DehydratedState, QueryKey } from "@tanstack/react-query";

import { listApiTokens } from "@/lib/api-token";
import { getMemberBalances, getSimplifiedTransfers } from "@/lib/balances";
import {
  getBudgetsWithProgress,
  getSafeToSpend,
  getSharedSpending,
} from "@/lib/budgets";
import {
  CACHE_RESOURCE,
  memberWalletsTag,
  userApiTokensTag,
  walletTag,
} from "@/lib/cache";
import { getCategories } from "@/lib/categories";
import { TRANSACTION_HISTORY_INITIAL_PAGE_SIZE } from "@/lib/constants";
import { resolveDateRange, utcDateValue } from "@/lib/dates";
import { applyFixture } from "@/lib/dev-fixtures";
import { DomainError } from "@/lib/errors";
import { getGoalsWithProgress } from "@/lib/goals";
import { getHistoryData } from "@/lib/history";
import { seedQuery, seededHydrationState } from "@/lib/hydration";
import { getMonthlyRollup } from "@/lib/insights";
import { listInviteLinks } from "@/lib/invites";
import { listFormerMembers, listMembers } from "@/lib/members";
import { listNotifications } from "@/lib/notifications";
import { queryKeys } from "@/lib/query-keys";
import { listRecurringItems } from "@/lib/recurring";
import {
  getBalanceStats,
  getCategoriesStats,
  getTransactionsHistory,
} from "@/lib/transactions";
import { cachedWalletsForMember, listWalletRoles } from "@/lib/wallet";

export type SeedContext = {
  walletId: string;
  userId: string;
  historyView: { timeframe: Timeframe; period: Period };
  dateRange: { from: Date; to: Date };
  dataMode: DevDataMode;
};

type SeededRead<Data> = {
  read: (ctx: SeedContext) => Promise<Data>;
  queryKey: (ctx: SeedContext) => QueryKey;
  tags: (ctx: SeedContext) => readonly string[];
  blocking: boolean;
  infinite?: boolean;
};

const dashboardReads = {
  insights: {
    read: async (ctx) =>
      applyFixture(
        "insights",
        await getMonthlyRollup(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.insights(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.insights)],
    blocking: true,
  },
  budgets: {
    read: async (ctx) =>
      applyFixture(
        "budgets",
        await getBudgetsWithProgress(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.budgets(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.budgets)],
    blocking: true,
  },
  safeToSpend: {
    read: async (ctx) =>
      applyFixture(
        "safeToSpend",
        await getSafeToSpend(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.safeToSpend(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.budgets)],
    blocking: true,
  },
  recurringItems: {
    read: async (ctx) =>
      applyFixture(
        "recurringItems",
        await listRecurringItems(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.recurringItems(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.recurring)],
    blocking: true,
  },
  sharedSpending: {
    read: async (ctx) =>
      applyFixture(
        "sharedSpending",
        await getSharedSpending(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.sharedSpending(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.budgets)],
    blocking: true,
  },
  balances: {
    read: async (ctx) =>
      applyFixture(
        "balances",
        await getMemberBalances(ctx.walletId, ctx.userId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.balances(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.balances)],
    blocking: true,
  },
  simplifiedDebts: {
    read: async (ctx) =>
      applyFixture(
        "simplifiedDebts",
        await getSimplifiedTransfers(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.simplifiedDebts(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.balances)],
    blocking: true,
  },
  goals: {
    read: async (ctx) =>
      applyFixture(
        "goals",
        await getGoalsWithProgress(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.goals(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.goals)],
    blocking: true,
  },
  historyData: {
    read: async (ctx) =>
      applyFixture(
        "historyData",
        await getHistoryData(
          ctx.walletId,
          ctx.historyView.timeframe,
          ctx.historyView.period,
        ),
        ctx.dataMode,
        {
          timeframe: ctx.historyView.timeframe,
          year: ctx.historyView.period.year,
          month: ctx.historyView.period.month,
        },
      ),
    queryKey: (ctx) =>
      queryKeys.overview.history(
        ctx.walletId,
        ctx.historyView.timeframe,
        ctx.historyView.period,
      ),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.history)],
    blocking: true,
  },
} as const satisfies Record<string, SeededRead<unknown>>;

const overviewReads = {
  overviewStats: {
    read: async (ctx) =>
      applyFixture(
        "overviewStats",
        await getBalanceStats(
          ctx.walletId,
          ctx.dateRange.from,
          ctx.dateRange.to,
        ),
        ctx.dataMode,
      ),
    queryKey: (ctx) =>
      queryKeys.overview.stats(
        ctx.walletId,
        ctx.dateRange.from,
        ctx.dateRange.to,
      ),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.transactions)],
    blocking: false,
  },
  overviewCategories: {
    read: async (ctx) =>
      applyFixture(
        "overviewCategories",
        await getCategoriesStats(
          ctx.walletId,
          ctx.dateRange.from,
          ctx.dateRange.to,
        ),
        ctx.dataMode,
      ),
    queryKey: (ctx) =>
      queryKeys.overview.categories(
        ctx.walletId,
        ctx.dateRange.from,
        ctx.dateRange.to,
      ),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.categories)],
    blocking: false,
  },
} as const satisfies Record<string, SeededRead<unknown>>;

const shellReads = {
  wallets: {
    read: async (ctx) =>
      applyFixture(
        "wallets",
        await cachedWalletsForMember(ctx.userId, ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: () => queryKeys.wallets,
    tags: (ctx) => [
      memberWalletsTag(ctx.userId),
      walletTag(ctx.walletId, CACHE_RESOURCE.wallet),
    ],
    blocking: false,
  },
  notifications: {
    read: async (ctx) =>
      applyFixture(
        "notifications",
        await listNotifications(ctx.walletId, ctx.userId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.notifications(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.notifications)],
    blocking: false,
  },
  walletMembers: {
    read: async (ctx) =>
      applyFixture(
        "walletMembers",
        await listMembers(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.walletMembers(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.members)],
    blocking: false,
  },
} as const satisfies Record<string, SeededRead<unknown>>;

const manageReads = {
  incomeCategories: {
    read: async (ctx) =>
      applyFixture(
        "incomeCategories",
        await getCategories(ctx.walletId, "income"),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.categories(ctx.walletId, "income"),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.categories)],
    blocking: false,
  },
  expenseCategories: {
    read: async (ctx) =>
      applyFixture(
        "expenseCategories",
        await getCategories(ctx.walletId, "expense"),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.categories(ctx.walletId, "expense"),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.categories)],
    blocking: false,
  },
  manageBudgets: {
    read: async (ctx) =>
      applyFixture(
        "budgets",
        await getBudgetsWithProgress(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.budgets(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.budgets)],
    blocking: false,
  },
  inviteLinks: {
    read: async (ctx) =>
      applyFixture(
        "inviteLinks",
        await listInviteLinks(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.inviteLinks(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.invites)],
    blocking: false,
  },
  formerMembers: {
    read: async (ctx) =>
      applyFixture(
        "formerMembers",
        await listFormerMembers(ctx.walletId),
        ctx.dataMode,
      ),
    queryKey: (ctx) => queryKeys.formerMembers(ctx.walletId),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.members)],
    blocking: false,
  },
} as const satisfies Record<string, SeededRead<unknown>>;

const accountReads = {
  walletRoles: {
    read: async (ctx) =>
      applyFixture(
        "walletRoles",
        await listWalletRoles(ctx.userId),
        ctx.dataMode,
      ),
    queryKey: () => queryKeys.walletRoles,
    tags: (ctx) => [memberWalletsTag(ctx.userId)],
    blocking: false,
  },
  apiTokens: {
    read: async (ctx) =>
      applyFixture("apiTokens", await listApiTokens(ctx.userId), ctx.dataMode),
    queryKey: () => queryKeys.apiTokens,
    tags: (ctx) => [userApiTokensTag(ctx.userId)],
    blocking: false,
  },
} as const satisfies Record<string, SeededRead<unknown>>;

const transactionsReads = {
  transactionsHistory: {
    read: async (ctx) =>
      applyFixture(
        "transactionsHistorySeeded",
        {
          pages: [
            await getTransactionsHistory(
              ctx.walletId,
              ctx.dateRange.from,
              ctx.dateRange.to,
              { limit: TRANSACTION_HISTORY_INITIAL_PAGE_SIZE },
            ),
          ],
          pageParams: [null],
        },
        ctx.dataMode,
      ),
    queryKey: (ctx) =>
      queryKeys.transactions.history(
        ctx.walletId,
        utcDateValue(ctx.dateRange.from),
        utcDateValue(ctx.dateRange.to),
        TRANSACTION_HISTORY_INITIAL_PAGE_SIZE,
      ),
    tags: (ctx) => [walletTag(ctx.walletId, CACHE_RESOURCE.transactions)],
    blocking: false,
    infinite: true,
  },
} as const satisfies Record<string, SeededRead<unknown>>;

export const seededReads = {
  ...dashboardReads,
  ...overviewReads,
  ...shellReads,
  ...manageReads,
  ...accountReads,
  ...transactionsReads,
};

export type SeededKey = keyof typeof seededReads;

export type SeededDataset = {
  [Key in SeededKey]: Awaited<ReturnType<(typeof seededReads)[Key]["read"]>>;
};

export type BlockingKeys = {
  [Key in SeededKey]: (typeof seededReads)[Key]["blocking"] extends true
    ? Key
    : never;
}[SeededKey];

export type BlockingDataset = Pick<SeededDataset, BlockingKeys>;

export const blockingKeys = Object.keys(seededReads).filter(
  (key) => seededReads[key as SeededKey].blocking,
) as BlockingKeys[];

export function seedContextFor(
  walletId: string,
  userId: string,
  dateRange: { from: Date; to: Date } = resolveDateRange(),
  dataMode: DevDataMode = "demo",
): SeedContext {
  return {
    walletId,
    userId,
    dateRange,
    dataMode,
    historyView: {
      timeframe: "month",
      period: {
        month: dateRange.to.getUTCMonth(),
        year: dateRange.to.getUTCFullYear(),
      },
    },
  };
}

export async function loadBlockingSeededReads(
  ctx: SeedContext,
): Promise<BlockingDataset> {
  const values = await Promise.all(
    blockingKeys.map((key) => seededReads[key].read(ctx)),
  );

  return Object.fromEntries(
    blockingKeys.map((key, index) => [key, values[index]]),
  ) as BlockingDataset;
}

export async function hydrationStateFor(
  keys: readonly SeededKey[],
  ctx: SeedContext,
  data: Partial<SeededDataset>,
): Promise<DehydratedState> {
  const queries = keys.map((key) => {
    const value = data[key];
    if (value === undefined) {
      throw new DomainError(`Missing seeded read data for "${key}"`);
    }
    const entry = seededReads[key];
    const infinite = "infinite" in entry ? entry.infinite : undefined;
    return seedQuery(entry.queryKey(ctx), value, infinite);
  });
  const tags = [...new Set(keys.flatMap((key) => seededReads[key].tags(ctx)))];

  return seededHydrationState(queries, tags);
}
