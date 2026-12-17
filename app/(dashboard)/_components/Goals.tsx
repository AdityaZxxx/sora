"use client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { MoreHorizontal, Pencil, Target, TrashIcon } from "lucide-react";
import { useState } from "react";

import AddIconButton from "@/components/ui/add-icon-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EmptyState from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useActiveWallet } from "@/hooks/use-wallets";
import { QUERY_STALE_TIME, DEFAULT_CURRENCY } from "@/lib/constants";
import { fetchReadJson } from "@/lib/fetch-json";
import { type GoalWithProgress } from "@/lib/goals";
import { getFormatterForCurrency } from "@/lib/helpers";
import { moneyNumber, toMoney } from "@/lib/money";
import { queryKeys } from "@/lib/query-keys";

import CreateGoalDialog from "./CreateGoalDialog";
import DeleteGoalDialog from "./DeleteGoalDialog";
import EditGoalDialog from "./EditGoalDialog";

const Goals = ({
  currency,
  canEdit = true,
  initialGoals,
}: {
  currency: string | null;
  canEdit?: boolean;
  initialGoals?: GoalWithProgress[];
}) => {
  const formatter = getFormatterForCurrency(currency ?? DEFAULT_CURRENCY);
  const { data: wallets } = useActiveWallet();
  const walletId = wallets?.active.id ?? "";

  const { data: goals = [] } = useSuspenseQuery({
    queryKey: queryKeys.goals(walletId),
    initialData: initialGoals,
    queryFn: () =>
      fetchReadJson<GoalWithProgress[]>(
        "/api/goals",
        "Unable to load the goals. Refresh the page and try again.",
      ),
    staleTime: QUERY_STALE_TIME,
    refetchOnWindowFocus: true,
  });

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-lg">Goals</CardTitle>
            <CardDescription>
              Savings targets for this space. Add a contribution by tagging an
              expense transaction with a goal.
            </CardDescription>
          </div>
          {canEdit ? (
            <CreateGoalDialog
              currency={currency}
              trigger={<AddIconButton label="New goal" />}
            />
          ) : undefined}
        </div>
      </CardHeader>
      <CardContent>
        {goals.length === 0 ? (
          <CardContent>
            <EmptyState
              icon={Target}
              hint="No goals yet. Add one to get started."
            />
          </CardContent>
        ) : (
          <div className="space-y-2">
            {goals.map((goal) => {
              const progress = Math.min(
                toMoney(goal.contributed)
                  .div(goal.target)
                  .times(100)
                  .toNumber(),
                100,
              );
              const reached = toMoney(goal.contributed).gte(goal.target);
              return (
                <div key={goal.id} className="space-y-2 rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span className="line-clamp-2 min-w-0 text-sm font-medium break-words" />
                          }
                        >
                          {goal.name}
                        </TooltipTrigger>
                        <TooltipContent>{goal.name}</TooltipContent>
                      </Tooltip>
                      {goal.deadline && (
                        <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground">
                          by {format(new Date(goal.deadline), "PPP")}
                        </span>
                      )}
                    </span>
                    {canEdit && (
                      <div className="flex shrink-0 items-center justify-end">
                        <GoalActions goal={goal} currency={currency} />
                      </div>
                    )}
                  </div>
                  <Progress
                    value={progress}
                    indicatorClassName={reached ? "bg-income" : "bg-primary"}
                    aria-label={`${goal.name} goal progress`}
                  />
                  <p className="text-xs text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground">
                      {Math.floor(progress)}%
                    </span>
                    {" · "}
                    {formatter.format(moneyNumber(goal.contributed))} of{" "}
                    {formatter.format(moneyNumber(goal.target))}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const GoalActions = ({
  goal,
  currency,
}: {
  goal: GoalWithProgress;
  currency: string | null;
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <Tooltip>
        <DropdownMenu>
          <TooltipTrigger
            render={
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted"
                    aria-label={`Open actions for ${goal.name} goal`}
                  />
                }
              />
            }
          >
            <span className="sr-only">Open actions</span>
            <MoreHorizontal className="h-4 w-4" />
          </TooltipTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="flex items-center gap-2"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-4 w-4 text-muted-foreground" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2"
              onClick={() => setDeleteOpen(true)}
            >
              <TrashIcon className="h-4 w-4 text-muted-foreground" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <TooltipContent>Actions</TooltipContent>
      </Tooltip>
      <EditGoalDialog
        goal={goal}
        currency={currency}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteGoalDialog
        goal={goal}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
};

export default Goals;
