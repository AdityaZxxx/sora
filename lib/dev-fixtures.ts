import type { ApiTokenSummary } from "@/lib/api-token";
import type {
  BudgetWithProgress,
  GetSharedSpendingResponseType,
} from "@/lib/budgets";
import type { getCategories } from "@/lib/categories";
import type { GoalWithProgress } from "@/lib/goals";
import type { GetHistoryDataResponseType } from "@/lib/history";
import type { MonthlyRollup } from "@/lib/insights";
import type { listFormerMembers, listMembers } from "@/lib/members";
import type { RecurringItemRow } from "@/lib/recurring";
import type { SettlementRow } from "@/lib/settlements";
import type {
  GetBalanceStatsResponseType,
  GetCategoriesStatsResponseType,
  GetTransactionsHistoryResponseType,
  TransactionHistoryRow,
} from "@/lib/transactions";
import type { listWalletsForMember } from "@/lib/wallet";
import type { MemberBalance, SimplifiedTransfer } from "@/schemas/balances";
import type { InviteLink, Notification } from "@prisma/client";

import { headers } from "next/headers";

import {
  CO_OWNER_ROLE,
  MEMBER_ROLE,
  OWNER_ROLE,
  VIEWER_ROLE,
} from "@/lib/constants";
import { monthOffsets } from "@/lib/dates";
import {
  DEV_DATA_HEADER,
  type DevDataMode,
  isDevEnvironment,
  parseDevDataMode,
} from "@/lib/dev-data-mode";

type MemberRow = Awaited<ReturnType<typeof listMembers>>[number];
type FormerMemberRow = Awaited<ReturnType<typeof listFormerMembers>>[number];
type CategoryRow = Awaited<ReturnType<typeof getCategories>>[number];
type WalletsPayload = Awaited<ReturnType<typeof listWalletsForMember>>;
type TransactionPage = GetTransactionsHistoryResponseType;
type SeededTransactionPage = {
  pages: TransactionPage[];
  pageParams: (string | null)[];
};
type UserSettings = {
  id: string;
  name: string | null;
  currency: string | null;
  createdAt: Date;
} | null;

export type FixtureKey =
  | "wallets"
  | "notifications"
  | "walletMembers"
  | "formerMembers"
  | "insights"
  | "budgets"
  | "recurringItems"
  | "sharedSpending"
  | "balances"
  | "simplifiedDebts"
  | "goals"
  | "historyData"
  | "overviewStats"
  | "overviewCategories"
  | "incomeCategories"
  | "expenseCategories"
  | "inviteLinks"
  | "transactionsHistorySeeded"
  | "transactionHistoryPage"
  | "safeToSpend"
  | "settlements"
  | "userSettings"
  | "apiTokens"
  | "walletRoles";

export type FixtureRequest = {
  cursor: string | null;
  limit: number | null;
  timeframe: string | null;
  year: number | null;
  month: number | null;
};

const EMPTY_REQUEST: FixtureRequest = {
  cursor: null,
  limit: null,
  timeframe: null,
  year: null,
  month: null,
};

const NOW = new Date();

const NAMES = [
  "Aleksandra Wiśniewska-Kowalczyk",
  "Christopher Alexander Montgomery III",
  "🦊 Fox",
  "王秀英",
  "J",
  "نور الهدى عبد الرحمن",
  "Đặng Thị Ngọc Hân",
  "Ólafur Darri Ólafsson",
  "dana",
] as const;

const EMAILS = [
  "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
  "first.last+billing-notifications@example.com",
  "a@b.test",
  "ops@sub.department.region.example.test",
  "sean.obrien-osuilleabhain@example.org",
  "dana@example.com",
] as const;

const CATEGORY_NAMES = [
  "Subscription Renewals",
  "Utilities & Internet",
  "Dining Out & Takeaway",
  "Aleksandra's Hobbies",
  "王秀英的日常开销",
  "🦊 Pet Supplies",
  "<b>Rent</b>",
  "Transport & Fuel",
  "Medical & Pharmacy",
  "Savings & Invest",
] as const;

const GOAL_NAMES = [
  "Aleksandra's Emergency Fund for the New House",
  "Christopher's Home Deposit and Renovation",
  "🦊 Vet Bills",
  "王秀英的旅行基金",
  "New Kitchen Before The Holidays",
  "Jo",
] as const;

const BILL_NAMES = [
  "Northwind Industries Holdings Family Medical Coverage",
  "Wiśniewska-Kowalczyk Apartment Rent Payment",
  "🦊 Pet Insurance and Premium Food Delivery",
  "王秀英的家庭宽带与手机套餐",
  "Electricity and Gas Equal Payment Plan",
  "Jo",
] as const;

const TRANSACTION_DESCRIPTIONS = [
  "Northwind Industries Holdings Q3 expense reimbursement for the joint household account including utilities internet and the plumber invoice dated 14 September",
  "Weekly grocery run at the farmers market with Aleksandra and Christopher plus household supplies and a birthday card",
  "🦊 Vet visit, vaccinations, and premium food for the fox",
  "王秀英的日常开销：超市、地铁卡和周末家庭聚餐",
  "Subscription renewal for cloud storage, design tools, and the family music plan",
  "Reimbursement from the landlord for the broken boiler repair",
  "Jo",
] as const;

const LONG_NOTE =
  "Paid back the share of the September utilities bill, the internet overage, and the plumber visit after the kitchen sink leak. Agreed to settle the remaining balance next month.";

function clip(value: string, max: number) {
  return value.length > max ? value.slice(0, max) : value;
}

function pick<T>(values: readonly T[], index: number): T {
  return values[index % values.length] as T;
}

function hoursAgo(hours: number) {
  return new Date(NOW.getTime() - hours * 60 * 60 * 1000);
}

function daysAgo(days: number) {
  return hoursAgo(days * 24);
}

function fixtureWallets(
  data: WalletsPayload,
  mode: DevDataMode,
): WalletsPayload {
  const base = data.wallets[0];
  if (!base) return data;
  const count =
    mode === "huge" ? 25 : mode === "worst" ? 4 : data.wallets.length;
  const walletNames = [
    "Wiśniewska-Kowalczyk Family Household Budget",
    "🦊",
    "王秀英的家",
    "Jo",
  ] as const;
  const wallets = Array.from({ length: Math.max(count, 1) }, (_, index) => {
    const template = data.wallets[index] ?? base;
    const isWorst = mode === "worst" || mode === "huge";
    return {
      ...template,
      id: index < data.wallets.length ? template.id : `${base.id}-dev-${index}`,
      name: isWorst ? clip(pick(walletNames, index), 50) : template.name,
      memberCount:
        mode === "huge"
          ? index === 0
            ? 1284
            : 1000000
          : mode === "worst"
            ? index === 0
              ? 1284
              : index === 1
                ? 1000000
                : 1
            : mode === "one" || mode === "empty"
              ? 1
              : template.memberCount,
    };
  });
  return {
    active: { id: data.active.id },
    wallets,
  };
}

function fixtureMembers(rows: MemberRow[], mode: DevDataMode): MemberRow[] {
  const fallback: MemberRow = {
    walletId: "",
    userId: "dev-member",
    role: OWNER_ROLE,
    joinedAt: NOW,
    leftAt: null,
    emailDigest: false,
    isPersonal: false,
    user: {
      id: "dev-member",
      name: "Avery",
      email: "avery@sora.test",
      image: null,
    },
  };
  const base = rows[0] ?? fallback;
  if (mode === "empty") {
    return [{ ...base, role: OWNER_ROLE }];
  }
  if (mode === "one") {
    return [
      {
        ...base,
        role: OWNER_ROLE,
        user: {
          ...base.user,
          name: "J",
          email: "a@b.test",
          image: null,
        },
      },
    ];
  }
  if (mode === "huge") {
    return Array.from({ length: 1000 }, (_, index) => {
      const template = rows[index % Math.max(rows.length, 1)] ?? fallback;
      const userId =
        index < rows.length ? template.userId : `dev-member-${index}`;
      return {
        ...template,
        userId,
        role:
          index === 0
            ? OWNER_ROLE
            : index === 1
              ? CO_OWNER_ROLE
              : index % 3 === 0
                ? VIEWER_ROLE
                : MEMBER_ROLE,
        emailDigest: index % 2 === 0,
        isPersonal: index === 0,
        user: {
          ...template.user,
          id: userId,
          name: `${pick(NAMES, index)} ${index + 1}`,
          email: `member${index + 1}.${pick(EMAILS, index)}`,
          image: index % 97 === 0 ? "/api/avatars/dev-missing" : null,
        },
      };
    });
  }
  return Array.from({ length: 8 }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? fallback;
    const userId =
      index < rows.length ? template.userId : `dev-member-${index}`;
    return {
      ...template,
      userId,
      role:
        index === 0
          ? OWNER_ROLE
          : index === 1
            ? CO_OWNER_ROLE
            : index % 2 === 0
              ? MEMBER_ROLE
              : VIEWER_ROLE,
      emailDigest: index % 2 === 0,
      isPersonal: index === 0,
      user: {
        ...template.user,
        id: userId,
        name: pick(NAMES, index),
        email: pick(EMAILS, index),
        image: index === 2 ? "/api/avatars/dev-missing" : null,
      },
    };
  });
}

function fixtureFormerMembers(
  rows: FormerMemberRow[],
  mode: DevDataMode,
): FormerMemberRow[] {
  if (mode === "empty") return [];
  if (mode === "one") return rows.slice(0, 1);
  return rows.map((row, index) => ({
    ...row,
    user: {
      ...row.user,
      name: row.user.name
        ? `${pick(NAMES, index + 4)} ${row.user.name}`
        : pick(NAMES, index),
    },
  }));
}

function fixtureNotifications(
  rows: Notification[],
  mode: DevDataMode,
): Notification[] {
  const base: Notification = rows[0] ?? {
    id: "dev-notification",
    walletId: "",
    userId: "",
    type: "unusual_spending",
    message: "A large expense was recorded.",
    readAt: null,
    createdAt: NOW,
  };
  if (mode === "empty") return [];
  const count = mode === "one" ? 1 : mode === "huge" ? 60 : 8;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? base;
    const createdAt =
      index === 0
        ? NOW
        : index === 1
          ? daysAgo(12)
          : index === 2
            ? daysAgo(335)
            : index === 3
              ? daysAgo(1095)
              : index === 4
                ? new Date(NOW.getTime() + 3 * 24 * 60 * 60 * 1000)
                : daysAgo(index * 2);
    return {
      ...template,
      id: `dev-notification-${index}`,
      message:
        mode === "one"
          ? "A settlement was recorded"
          : index === 0
            ? "Aleksandra Wiśniewska-Kowalczyk added a $1,000,000,000,000.00 expense in Subscription Renewals with a very long note for the household"
            : index === 1
              ? "🦊 Fox paid you back for the Northwind Industries Holdings family medical coverage and utilities bill"
              : index === 2
                ? "王秀英 changed the budget for 王秀英的日常开销 to a hard limit"
                : "Christopher Alexander Montgomery III recorded a settlement",
      readAt: index % 3 === 0 ? null : daysAgo(index + 4),
      createdAt,
    };
  });
}

function fixtureCategories(
  rows: CategoryRow[],
  mode: DevDataMode,
): CategoryRow[] {
  const base: CategoryRow = rows[0] ?? {
    id: "dev-category",
    createdAt: NOW,
    name: "Rent",
    walletId: "",
    icon: "🏠",
    iconKind: "emoji",
    iconColor: null,
    type: "expense",
    createdById: null,
    createdByName: "Avery",
  };
  if (mode === "empty") return [];
  const count = mode === "one" ? 1 : mode === "huge" ? 60 : 8;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? base;
    const rawName =
      mode === "one"
        ? "Rent"
        : mode === "huge"
          ? `${clip(pick(CATEGORY_NAMES, index), 14)} ${String(index + 1).padStart(3, "0")}`
          : pick(CATEGORY_NAMES, index);
    return {
      ...template,
      id: index < rows.length ? template.id : `dev-category-${index}`,
      name: clip(rawName, 20),
      createdByName: pick(NAMES, index),
    };
  });
}

function fixtureBudgets(
  rows: BudgetWithProgress[],
  mode: DevDataMode,
): BudgetWithProgress[] {
  const base: BudgetWithProgress = rows[0] ?? {
    id: "dev-budget",
    category: "Subscription Renewals",
    amount: "1000000000000.00",
    mode: "soft",
    spent: "1420000000000.00",
    remaining: "-420000000000.00",
    percent: 142,
  };
  if (mode === "empty") return [];
  const count = mode === "one" ? 1 : mode === "huge" ? 25 : 5;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? base;
    if (mode === "one") {
      return {
        ...template,
        id: "dev-budget-0",
        category: "Rent",
        amount: "1.00",
        spent: "0.00",
        remaining: "1.00",
        percent: 0,
      };
    }
    const figures = [
      {
        amount: "1000000000000.00",
        spent: "1420000000000.00",
        remaining: "-420000000000.00",
        percent: 142,
      },
      { amount: "1.00", spent: "0.00", remaining: "1.00", percent: 0 },
      {
        amount: "100.00",
        spent: "100.00",
        remaining: "0.00",
        percent: 100,
      },
      {
        amount: "1000.00",
        spent: "1.00",
        remaining: "999.00",
        percent: 0.1,
      },
      {
        amount: "1.00",
        spent: "999.99",
        remaining: "-998.99",
        percent: 99999,
      },
    ] as const;
    const category =
      index === 0
        ? "Subscription Renewals"
        : index === 1
          ? "Aleksandra's Hobbies"
          : clip(pick(CATEGORY_NAMES, index), 20);
    return {
      ...template,
      id: index < rows.length ? template.id : `dev-budget-${index}`,
      category,
      ...pick(figures, index),
      mode: index % 2 === 0 ? "soft" : "hard",
    };
  });
}

function fixtureGoals(
  rows: GoalWithProgress[],
  mode: DevDataMode,
): GoalWithProgress[] {
  const base: GoalWithProgress = rows[0] ?? {
    id: "dev-goal",
    name: "Aleksandra's Emergency Fund for the New House",
    target: "1000000000000.00",
    deadline: daysAgo(-30),
    contributed: "0.00",
  };
  if (mode === "empty") return [];
  const count = mode === "one" ? 1 : mode === "huge" ? 40 : 6;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? base;
    if (mode === "one") {
      return {
        ...template,
        id: "dev-goal-0",
        name: "J",
        target: "1.00",
        contributed: "0.00",
        deadline: null,
      };
    }
    return {
      ...template,
      id: index < rows.length ? template.id : `dev-goal-${index}`,
      name:
        mode === "huge"
          ? clip(`${pick(GOAL_NAMES, index)} ${index + 1}`, 50)
          : clip(pick(GOAL_NAMES, index), 50),
      target:
        index === 0
          ? "1000000000000.00"
          : index === 1
            ? "1000000000000.00"
            : index === 2
              ? "1.00"
              : "5000.00",
      contributed:
        index === 0
          ? "0.00"
          : index === 1
            ? "1000000000000.00"
            : index === 2
              ? "1000000000000.00"
              : "1250.00",
      deadline:
        index === 5
          ? null
          : index % 2 === 0
            ? daysAgo(-30 - index)
            : daysAgo(30 * index),
    };
  });
}

function fixtureRecurring(
  rows: RecurringItemRow[],
  mode: DevDataMode,
): RecurringItemRow[] {
  const base: RecurringItemRow = rows[0] ?? {
    id: "dev-recurring",
    name: "Northwind Industries Holdings Family Medical Coverage",
    amount: "1000000000000.00",
    category: "Medical & Pharmacy",
    categoryIcon: "💊",
    categoryIconKind: "emoji",
    categoryIconColor: null,
    type: "expense",
    frequency: "monthly",
    weekday: null,
    dayOfMonth: 14,
    startDate: daysAgo(90),
    endDate: null,
    paused: false,
    lastPostedAt: daysAgo(30),
    createdAt: daysAgo(90),
    dueDate: daysAgo(-2),
    isDue: true,
    isOverdue: true,
  };
  if (mode === "empty") return [];
  const count = mode === "one" ? 1 : mode === "huge" ? 100 : 6;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? base;
    if (mode === "one") {
      return {
        ...template,
        id: "dev-recurring-0",
        name: "J",
        amount: "1.00",
        type: "expense",
        paused: false,
        isDue: true,
        isOverdue: false,
        dueDate: NOW,
      };
    }
    const isDue = index < 4;
    return {
      ...template,
      id: index < rows.length ? template.id : `dev-recurring-${index}`,
      name:
        mode === "huge"
          ? clip(`${pick(BILL_NAMES, index)} ${index + 1}`, 60)
          : clip(pick(BILL_NAMES, index), 60),
      amount:
        index === 0
          ? "1000000000000.00"
          : index === 1
            ? "1.00"
            : index === 2
              ? "12345678.90"
              : "42.50",
      category: clip(pick(CATEGORY_NAMES, index), 20),
      type: index % 3 === 0 ? "income" : "expense",
      frequency: index % 2 === 0 ? "monthly" : "weekly",
      weekday: index % 2 === 0 ? null : 1,
      dayOfMonth: index % 2 === 0 ? 14 : null,
      paused: index % 4 === 3,
      isDue,
      isOverdue: index === 0,
      dueDate: isDue ? daysAgo(index) : daysAgo(-10 - index),
      lastPostedAt: index === 0 ? null : daysAgo(30 + index),
    };
  });
}

function fixtureBalances(
  rows: MemberBalance[],
  mode: DevDataMode,
): MemberBalance[] {
  if (mode === "empty") return [];
  if (mode === "one") {
    return [{ userId: "dev-member-1", name: "J", balance: "1.00" }];
  }
  const count = mode === "huge" ? 200 : 6;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)];
    const balance =
      index === 0
        ? "1000000000000.00"
        : index === 1
          ? "-1000000000000.00"
          : index === 2
            ? "0.00"
            : index === 3
              ? "0.01"
              : index % 2 === 0
                ? "12345678.90"
                : "-42.50";
    return {
      userId:
        index < rows.length
          ? (template?.userId ?? `dev-member-${index}`)
          : `dev-member-${index}`,
      name:
        mode === "huge"
          ? `${pick(NAMES, index)} ${index + 1}`
          : pick(NAMES, index),
      balance,
    };
  });
}

function fixtureSimplifiedTransfers(
  rows: SimplifiedTransfer[],
  mode: DevDataMode,
): SimplifiedTransfer[] {
  if (mode === "empty") return [];
  if (mode === "one") {
    return [
      {
        fromUserId: "dev-1",
        fromName: "J",
        toUserId: "dev-2",
        toName: "Jo",
        amount: "1.00",
      },
    ];
  }
  const count = mode === "huge" ? 100 : 5;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)];
    return {
      fromUserId:
        index < rows.length
          ? (template?.fromUserId ?? `dev-from-${index}`)
          : `dev-from-${index}`,
      fromName: pick(NAMES, index),
      toUserId:
        index < rows.length
          ? (template?.toUserId ?? `dev-to-${index}`)
          : `dev-to-${index}`,
      toName: pick(NAMES, index + 3),
      amount:
        index === 0 ? "1000000000000.00" : index === 1 ? "1.00" : "12345678.90",
    };
  });
}

function fixtureSettlements(
  rows: SettlementRow[],
  mode: DevDataMode,
): SettlementRow[] {
  if (mode === "empty") return [];
  const count = mode === "one" ? 1 : mode === "huge" ? 100 : 5;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)];
    if (mode === "one") {
      return {
        id: "dev-settlement-0",
        date: NOW,
        amount: "1.00",
        note: "Coffee",
        payerName: "J",
        receiverName: "Jo",
        isParty: true,
        isPayer: true,
      };
    }
    return {
      id:
        index < rows.length
          ? (template?.id ?? `dev-settlement-${index}`)
          : `dev-settlement-${index}`,
      date: index === 2 ? daysAgo(400) : daysAgo(index * 5),
      amount:
        index === 3
          ? null
          : index === 0
            ? "1000000000000.00"
            : index === 1
              ? "0.01"
              : "12345678.90",
      note:
        index === 0
          ? clip(LONG_NOTE, 200)
          : index === 1
            ? null
            : "Settled over bank transfer",
      payerName: index === 3 ? null : pick(NAMES, index),
      receiverName: index === 3 ? null : pick(NAMES, index + 2),
      isParty: index !== 3,
      isPayer: index % 2 === 0,
    };
  });
}

function transaction(
  base: TransactionHistoryRow,
  index: number,
  mode: DevDataMode,
): TransactionHistoryRow {
  const descriptions = TRANSACTION_DESCRIPTIONS;
  return {
    ...base,
    id: `dev-tx-${index}`,
    date: daysAgo(index * 1.5),
    description:
      mode === "one"
        ? "Coffee"
        : clip(
            index === 0
              ? pick(descriptions, 0)
              : index === 1
                ? pick(descriptions, 1)
                : index === 2
                  ? pick(descriptions, 2)
                  : index === 3
                    ? pick(descriptions, 3)
                    : pick(descriptions, index),
            200,
          ),
    amount:
      mode === "one"
        ? "1.00"
        : index === 0
          ? "1000000000000.00"
          : index === 1
            ? "1000000000000.00"
            : index === 2
              ? "0.01"
              : index === 3
                ? "12345678.90"
                : "42.50",
    type: mode === "one" ? "expense" : index % 3 === 0 ? "income" : "expense",
    category: mode === "one" ? "Rent" : clip(pick(CATEGORY_NAMES, index), 20),
    goalId: index % 5 === 0 ? base.goalId : null,
    addedByName: mode === "one" ? "J" : pick(NAMES, index),
    hasShares: index % 4 === 0,
  };
}

function fixtureTransactionTuple(): { base: TransactionHistoryRow } {
  const base: TransactionHistoryRow = {
    id: "dev-base-tx",
    date: NOW,
    description: "Groceries",
    amount: "42.50",
    type: "expense",
    category: "Groceries",
    categoryIcon: "🛒",
    categoryIconKind: "emoji",
    categoryIconColor: null,
    goalId: null,
    addedById: "dev-member",
    addedVia: null,
    hasShares: false,
    addedByName: "Avery",
  };
  return { base };
}

function fixtureTransactionPage(
  data: TransactionPage,
  mode: DevDataMode,
  request: FixtureRequest,
): TransactionPage {
  if (mode === "empty") return { transactions: [], nextCursor: null };
  const base = data.transactions[0] ?? fixtureTransactionTuple().base;
  if (mode === "one") {
    return {
      transactions: [transaction(base, 0, "one")],
      nextCursor: null,
    };
  }
  if (mode === "worst") {
    return {
      transactions: Array.from({ length: 8 }, (_, index) =>
        transaction(base, index, "worst"),
      ),
      nextCursor: null,
    };
  }
  const total = 1200;
  const limit = request.limit ?? 40;
  const start = request.cursor?.startsWith("dev:")
    ? Number.parseInt(request.cursor.slice(4), 10)
    : 0;
  const safeStart = Number.isFinite(start) ? Math.max(0, start) : 0;
  const end = Math.min(safeStart + limit, total);
  const transactions = Array.from(
    { length: Math.max(0, end - safeStart) },
    (_, offset) => transaction(base, safeStart + offset, "huge"),
  );
  return {
    transactions,
    nextCursor: end < total ? `dev:${end}` : null,
  };
}

function fixtureTransactionsSeeded(
  data: SeededTransactionPage,
  mode: DevDataMode,
): SeededTransactionPage {
  if (mode === "huge") {
    const first = fixtureTransactionPage(
      { transactions: [], nextCursor: null },
      "huge",
      { ...EMPTY_REQUEST, limit: 40 },
    );
    return { pages: [first], pageParams: [null] };
  }
  const basePage: TransactionPage = data.pages[0] ?? {
    transactions: [],
    nextCursor: null,
  };
  const transformed = fixtureTransactionPage(basePage, mode, EMPTY_REQUEST);
  return {
    pages: [transformed],
    pageParams: data.pageParams.length > 0 ? data.pageParams : [null],
  };
}

function fixtureInsights(
  data: MonthlyRollup,
  mode: DevDataMode,
): MonthlyRollup {
  if (mode === "empty") return [];
  if (mode === "one") {
    const months = monthOffsets(6);
    return months.map(({ year, month }, index) => {
      const existing = data.find(
        (bucket) => bucket.year === year && bucket.month === month,
      );
      const isCurrent = index === months.length - 1;
      return {
        year,
        month,
        income: isCurrent ? "1.00" : "0.00",
        expense: existing?.expense && !isCurrent ? existing.expense : "0.00",
        savingsRate: isCurrent ? 1 : 0,
      };
    });
  }
  if (data.length === 0) return data;
  return data.map((row, index) => ({
    ...row,
    income:
      index === data.length - 1
        ? "1000000000000.00"
        : index === data.length - 2
          ? "0.00"
          : mode === "huge"
            ? "1000000000000.00"
            : "12345678.90",
    expense:
      index === data.length - 1
        ? "0.01"
        : index === data.length - 2
          ? "500.00"
          : "12345678.90",
    savingsRate:
      index === data.length - 1
        ? 0.999999
        : index === data.length - 2
          ? 0
          : index % 2 === 0
            ? -0.25
            : 0.42,
  }));
}

function fixtureHistory(
  data: GetHistoryDataResponseType,
  mode: DevDataMode,
  request: FixtureRequest,
): GetHistoryDataResponseType {
  if (mode === "empty") return [];
  if (mode === "one") {
    const template = data[0] ?? {
      year: request.year ?? NOW.getUTCFullYear(),
      month: request.month ?? NOW.getUTCMonth(),
      expense: "0.00",
      income: "0.00",
      day: 1,
    };
    return [
      {
        ...template,
        income: "1.00",
        expense: "0.00",
      },
    ];
  }
  if (data.length > 0) {
    return data.map((row, index) => ({
      ...row,
      income:
        index === 0
          ? "1000000000000.00"
          : index % 3 === 0
            ? "12345678.90"
            : row.income,
      expense:
        index === 0
          ? "1000000000000.00"
          : index % 4 === 0
            ? "12345678.90"
            : row.expense,
    }));
  }
  const timeframe = request.timeframe ?? "month";
  const year = request.year ?? NOW.getUTCFullYear();
  const month = request.month ?? NOW.getUTCMonth();
  if (timeframe === "year") {
    return Array.from({ length: 12 }, (_, monthIndex) => ({
      year,
      month: monthIndex,
      income: monthIndex === 0 ? "1000000000000.00" : "12345678.90",
      expense: monthIndex === 0 ? "1000000000000.00" : "999.99",
    }));
  }
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Array.from({ length: days }, (_, dayIndex) => ({
    year,
    month,
    day: dayIndex + 1,
    income: dayIndex === 0 ? "1000000000000.00" : "12345678.90",
    expense: dayIndex === 0 ? "1000000000000.00" : "999.99",
  }));
}

function fixtureBalanceStats(
  data: GetBalanceStatsResponseType,
  mode: DevDataMode,
): GetBalanceStatsResponseType {
  if (mode === "empty") return { income: "0.00", expense: "0.00", net: "0.00" };
  if (mode === "one") return { income: "1.00", expense: "0.00", net: "1.00" };
  return {
    income: "1000000000000.00",
    expense: "1000000000000.00",
    net: "-1000000000000.00",
  };
}

function fixtureCategoriesStats(
  data: GetCategoriesStatsResponseType,
  mode: DevDataMode,
): GetCategoriesStatsResponseType {
  const base: GetCategoriesStatsResponseType["categories"][number] = data
    .categories[0] ?? {
    type: "expense",
    category: "Subscription Renewals",
    categoryIcon: "💳",
    categoryIconKind: "emoji",
    categoryIconColor: null,
    _sum: { amount: "1000000000000.00" },
  };
  if (mode === "empty") {
    return { categories: [], totalIncome: "0.00", totalExpense: "0.00" };
  }
  if (mode === "one") {
    return {
      categories: [
        {
          ...base,
          category: "Rent",
          type: "expense",
          _sum: { amount: "1.00" },
        },
      ],
      totalIncome: "0.00",
      totalExpense: "1.00",
    };
  }
  const count = mode === "huge" ? 40 : 8;
  const categories = Array.from({ length: count }, (_, index) => {
    const template =
      data.categories[index % Math.max(data.categories.length, 1)] ?? base;
    return {
      ...template,
      type: index % 3 === 0 ? "income" : "expense",
      category:
        mode === "huge"
          ? clip(`${pick(CATEGORY_NAMES, index)} ${index + 1}`, 20)
          : clip(pick(CATEGORY_NAMES, index), 20),
      _sum: {
        amount:
          index === 0
            ? "1000000000000.00"
            : index === 1
              ? "1.00"
              : "12345678.90",
      },
    };
  });
  return {
    categories,
    totalIncome: "1000000000000.00",
    totalExpense: "1000000000000.00",
  };
}

function fixtureInviteLinks(
  rows: InviteLink[],
  mode: DevDataMode,
): InviteLink[] {
  if (mode === "empty") return [];
  const base: InviteLink = rows[0] ?? {
    id: "dev-invite-0",
    token: "dev-token-0",
    walletId: "",
    createdById: "",
    createdAt: NOW,
    revokedAt: null,
  };
  const count = mode === "one" ? 1 : mode === "huge" ? 20 : 3;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? base;
    return {
      ...template,
      id: index < rows.length ? template.id : `dev-invite-${index}`,
      token:
        index === 0
          ? "https-token-fixture-0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
          : template.token,
      createdAt: daysAgo(index * 10),
      revokedAt: null,
    };
  });
}

function fixtureApiTokens(
  rows: ApiTokenSummary[],
  mode: DevDataMode,
): ApiTokenSummary[] {
  if (mode === "empty") return [];
  const base: ApiTokenSummary = rows[0] ?? {
    id: "dev-token-0",
    name: "Household automation",
    scope: "read-only",
    createdAt: NOW,
    expiresAt: null,
    revokedAt: null,
    wallets: [],
  };
  const count = mode === "one" ? 1 : mode === "huge" ? 50 : 4;
  const walletNames = [
    "Wiśniewska-Kowalczyk Family Household Budget",
    "🦊",
    "王秀英的家",
    "Jo",
  ] as const;
  return Array.from({ length: count }, (_, index) => {
    const template = rows[index % Math.max(rows.length, 1)] ?? base;
    const walletTemplate = template.wallets[0]?.wallet;
    return {
      ...template,
      id: index < rows.length ? template.id : `dev-token-${index}`,
      name:
        mode === "one"
          ? "J"
          : clip(
              `${pick(walletNames, index)} billing reconciliation token ${index + 1}`,
              80,
            ),
      scope: index % 2 === 0 ? "read-write" : "read-only",
      createdAt: daysAgo(index * 3),
      expiresAt:
        index % 3 === 0 ? daysAgo(2) : index % 3 === 1 ? null : daysAgo(-90),
      revokedAt: index % 4 === 3 ? daysAgo(1) : null,
      wallets: walletTemplate
        ? [
            {
              wallet: {
                ...walletTemplate,
                name: clip(pick(walletNames, index), 50),
              },
            },
          ]
        : template.wallets,
    };
  });
}

function fixtureUserSettings(
  data: UserSettings,
  mode: DevDataMode,
): UserSettings {
  if (!data) return data;
  if (mode === "worst" || mode === "huge") {
    return {
      ...data,
      name: "Wiśniewska-Kowalczyk Family Household Budget",
    };
  }
  if (mode === "one") return { ...data, name: "J" };
  return data;
}

function fixtureSharedSpending(
  data: GetSharedSpendingResponseType,
  mode: DevDataMode,
): GetSharedSpendingResponseType {
  if (mode === "empty") return { thisMonth: "0.00", lastMonth: "0.00" };
  if (mode === "one") return { thisMonth: "1.00", lastMonth: "0.00" };
  return { thisMonth: "1000000000000.00", lastMonth: "0.01" };
}

function fixtureSafeToSpend(data: string, mode: DevDataMode): string {
  if (mode === "empty") return "0.00";
  if (mode === "one") return "1.00";
  return "1000000000000.00";
}

type FixtureValue =
  | WalletsPayload
  | Notification[]
  | MemberRow[]
  | FormerMemberRow[]
  | MonthlyRollup
  | BudgetWithProgress[]
  | RecurringItemRow[]
  | GetSharedSpendingResponseType
  | MemberBalance[]
  | SimplifiedTransfer[]
  | GoalWithProgress[]
  | GetHistoryDataResponseType
  | GetBalanceStatsResponseType
  | GetCategoriesStatsResponseType
  | CategoryRow[]
  | InviteLink[]
  | SeededTransactionPage
  | TransactionPage
  | string
  | SettlementRow[]
  | UserSettings
  | ApiTokenSummary[];

export function applyFixture<T>(
  key: FixtureKey,
  data: T,
  mode: DevDataMode,
  request?: Partial<FixtureRequest>,
): T;
export function applyFixture(
  key: FixtureKey,
  data: FixtureValue,
  mode: DevDataMode,
  request: Partial<FixtureRequest> = EMPTY_REQUEST,
): FixtureValue {
  if (mode === "demo" || !isDevEnvironment()) return data;
  const req: FixtureRequest = { ...EMPTY_REQUEST, ...request };
  switch (key) {
    case "wallets":
      return fixtureWallets(data as WalletsPayload, mode);
    case "notifications":
      return fixtureNotifications(data as Notification[], mode);
    case "walletMembers":
      return fixtureMembers(data as MemberRow[], mode);
    case "formerMembers":
      return fixtureFormerMembers(data as FormerMemberRow[], mode);
    case "insights":
      return fixtureInsights(data as MonthlyRollup, mode);
    case "budgets":
      return fixtureBudgets(data as BudgetWithProgress[], mode);
    case "recurringItems":
      return fixtureRecurring(data as RecurringItemRow[], mode);
    case "sharedSpending":
      return fixtureSharedSpending(data as GetSharedSpendingResponseType, mode);
    case "balances":
      return fixtureBalances(data as MemberBalance[], mode);
    case "simplifiedDebts":
      return fixtureSimplifiedTransfers(data as SimplifiedTransfer[], mode);
    case "goals":
      return fixtureGoals(data as GoalWithProgress[], mode);
    case "historyData":
      return fixtureHistory(data as GetHistoryDataResponseType, mode, req);
    case "overviewStats":
      return fixtureBalanceStats(data as GetBalanceStatsResponseType, mode);
    case "overviewCategories":
      return fixtureCategoriesStats(
        data as GetCategoriesStatsResponseType,
        mode,
      );
    case "incomeCategories":
    case "expenseCategories":
      return fixtureCategories(data as CategoryRow[], mode);
    case "inviteLinks":
      return fixtureInviteLinks(data as InviteLink[], mode);
    case "transactionsHistorySeeded":
      return fixtureTransactionsSeeded(data as SeededTransactionPage, mode);
    case "transactionHistoryPage":
      return fixtureTransactionPage(data as TransactionPage, mode, req);
    case "safeToSpend":
      return fixtureSafeToSpend(data as string, mode);
    case "settlements":
      return fixtureSettlements(data as SettlementRow[], mode);
    case "userSettings":
      return fixtureUserSettings(data as UserSettings, mode);
    case "apiTokens":
      return fixtureApiTokens(data as ApiTokenSummary[], mode);
    case "walletRoles":
      return data;
  }
}

export function fixtureMemberCount(mode: DevDataMode, actual: number) {
  if (!isDevEnvironment() || mode === "demo") return actual;
  if (mode === "worst" || mode === "huge") return 1284;
  return 3;
}

export function fixtureDisplayName(mode: DevDataMode, actual: string) {
  if (!isDevEnvironment() || mode === "demo") return actual;
  if (mode === "one") return "J";
  if (mode === "empty") return "Avery";
  return "Aleksandra Wiśniewska-Kowalczyk";
}

export function fixtureWalletName(mode: DevDataMode, actual: string | null) {
  if (!isDevEnvironment() || mode === "demo") return actual;
  if (mode === "one") return "J";
  if (mode === "empty") return actual;
  return "Wiśniewska-Kowalczyk Family Household Budget";
}

export async function devDataModeFromHeaders(): Promise<DevDataMode> {
  if (!isDevEnvironment()) return "demo";
  const requestHeaders = await headers();
  return parseDevDataMode(requestHeaders.get(DEV_DATA_HEADER));
}

export function devDataModeFromRequest(request: Request): DevDataMode {
  if (!isDevEnvironment()) return "demo";
  const fromHeader = parseDevDataMode(request.headers.get(DEV_DATA_HEADER));
  if (fromHeader !== "demo") return fromHeader;
  return parseDevDataMode(new URL(request.url).searchParams.get("data"));
}

type ApiFixture = {
  key: FixtureKey;
  request?: Partial<FixtureRequest>;
};

function intParam(value: string | null) {
  if (value === null) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function apiFixtureFor(request: Request): ApiFixture | null {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const params = url.searchParams;
  switch (pathname) {
    case "/api/wallets":
      return { key: "wallets" };
    case "/api/notifications":
      return { key: "notifications" };
    case "/api/members":
      return { key: "walletMembers" };
    case "/api/former-members":
      return { key: "formerMembers" };
    case "/api/insights":
      return { key: "insights" };
    case "/api/budgets":
      return { key: "budgets" };
    case "/api/recurring-items":
      return { key: "recurringItems" };
    case "/api/stats/shared-spending":
      return { key: "sharedSpending" };
    case "/api/balances":
      return { key: "balances" };
    case "/api/simplified-debts":
      return { key: "simplifiedDebts" };
    case "/api/goals":
      return { key: "goals" };
    case "/api/history-data":
      return {
        key: "historyData",
        request: {
          timeframe: params.get("timeframe"),
          year: intParam(params.get("year")),
          month: intParam(params.get("month")),
        },
      };
    case "/api/stats/balance":
      return { key: "overviewStats" };
    case "/api/stats/categories":
      return { key: "overviewCategories" };
    case "/api/categories":
      return {
        key:
          params.get("type") === "income"
            ? "incomeCategories"
            : "expenseCategories",
      };
    case "/api/invite-links":
      return { key: "inviteLinks" };
    case "/api/transaction-history":
      return {
        key: "transactionHistoryPage",
        request: {
          cursor: params.get("cursor"),
          limit: intParam(params.get("limit")),
        },
      };
    case "/api/stats/safe-to-spend":
      return { key: "safeToSpend" };
    case "/api/settlements":
      return { key: "settlements" };
    case "/api/user-settings":
      return { key: "userSettings" };
    case "/api/account/api-tokens":
      return { key: "apiTokens" };
    case "/api/account/wallet-roles":
      return { key: "walletRoles" };
    default:
      return null;
  }
}

export function applyApiFixture<T>(request: Request, data: T): T {
  if (!isDevEnvironment()) return data;
  const mode = devDataModeFromRequest(request);
  if (mode === "demo") return data;
  const fixture = apiFixtureFor(request);
  if (!fixture) return data;
  return applyFixture(fixture.key, data, mode, {
    ...EMPTY_REQUEST,
    ...fixture.request,
  });
}
