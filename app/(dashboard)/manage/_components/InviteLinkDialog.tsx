"use client";
import type { InviteLink } from "@prisma/client";
import type { ReactElement, ReactNode } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Loader2, PlusSquare, TrashIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { toast } from "sonner";

import { PendingContent } from "@/components/PendingContent";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useActiveWallet } from "@/hooks/use-wallets";
import { actionErrorMessage, unwrapAction } from "@/lib/action-client";
import { QUERY_STALE_TIME } from "@/lib/constants";
import { fetchReadJson } from "@/lib/fetch-json";
import { queryKeys } from "@/lib/query-keys";

import {
  createInviteLink,
  revokeInviteLink,
  rotateInviteLink,
} from "../_actions/invite";

const QRCodeSVG = dynamic(
  () => import("qrcode.react").then((mod) => mod.QRCodeSVG),
  { ssr: false },
);

interface Props {
  trigger?: ReactNode;
}

const inviteUrl = (token: string) =>
  `${window.location.origin}/invite/${token}`;

const InviteLinkDialog = ({ trigger }: Props) => {
  const [open, setOpen] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { data: wallets } = useActiveWallet();
  const walletId = wallets?.active.id ?? "";

  const { data: inviteLinks = [], isLoading } = useQuery<InviteLink[]>({
    queryKey: queryKeys.inviteLinks(walletId),
    queryFn: () =>
      fetchReadJson<InviteLink[]>(
        "/api/invite-links",
        "Unable to load the invite links. Refresh the page and try again.",
      ),
    enabled: open,
    staleTime: QUERY_STALE_TIME,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return unwrapAction(await createInviteLink());
    },
    onSuccess: async () => {
      toast.success("Invite link created", { id: "invite-link" });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.inviteLinks(walletId),
      });
    },
    onError: (error) => {
      toast.error(
        actionErrorMessage(
          error,
          "Unable to create the invite link. Try again.",
        ),
        {
          id: "invite-link",
        },
      );
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async (input: Parameters<typeof revokeInviteLink>[0]) => {
      return unwrapAction(await revokeInviteLink(input));
    },
    onSuccess: async () => {
      toast.success("Invite link revoked", { id: "invite-link" });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.inviteLinks(walletId),
      });
    },
    onError: (error) => {
      toast.error(
        actionErrorMessage(
          error,
          "Unable to revoke the invite link. Try again.",
        ),
        {
          id: "invite-link",
        },
      );
    },
  });

  const rotateMutation = useMutation({
    mutationFn: async () => {
      return unwrapAction(await rotateInviteLink());
    },
    onSuccess: async () => {
      toast.success("Invite link rotated. The old link no longer works.", {
        id: "invite-link",
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.inviteLinks(walletId),
      });
    },
    onError: (error) => {
      toast.error(
        actionErrorMessage(
          error,
          "Unable to rotate the invite link. Try again.",
        ),
        { id: "invite-link" },
      );
    },
  });

  const copyLink = async (url: string, id: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const triggerElement = (trigger ?? <Button>Invite</Button>) as ReactElement;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={triggerElement} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite link</DialogTitle>
          <DialogDescription>
            Anyone who signs in through this link joins your wallet. Revoke it
            any time to stop new members from joining.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : inviteLinks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active invite link. Create one to share your wallet with another
            member.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Show QR codes
              </span>
              <Switch
                checked={showQr}
                onCheckedChange={setShowQr}
                aria-label="Show QR codes"
              />
            </div>
            <div className="space-y-3">
              {inviteLinks.map((link) => {
                const url = inviteUrl(link.token);
                return (
                  <div
                    key={link.id}
                    className="flex flex-col items-center gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
                  >
                    {showQr && (
                      <div className="shrink-0 rounded-md bg-white p-2 outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
                        <QRCodeSVG value={url} size={112} />
                      </div>
                    )}
                    <div className="w-full min-w-0 flex-1 space-y-2">
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span className="block truncate text-xs text-muted-foreground">
                              {url}
                            </span>
                          }
                        />
                        <TooltipContent>{url}</TooltipContent>
                      </Tooltip>
                      <div className="flex gap-2">
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => copyLink(url, link.id)}
                                aria-label={
                                  copiedId === link.id
                                    ? "Copied"
                                    : "Copy invite link"
                                }
                              />
                            }
                          >
                            {copiedId === link.id ? <Check /> : <Copy />}
                          </TooltipTrigger>
                          <TooltipContent>
                            {copiedId === link.id
                              ? "Copied"
                              : "Copy invite link"}
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger
                            render={<span className="inline-flex" />}
                          >
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:bg-destructive/10"
                              disabled={revokeMutation.isPending}
                              onClick={() =>
                                revokeMutation.mutate({ id: link.id })
                              }
                              aria-label="Revoke invite link"
                            >
                              <TrashIcon />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Revoke invite link</TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <DialogFooter className="flex-col-reverse items-stretch sm:flex-row sm:items-center">
          <DialogClose
            render={
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
              />
            }
          >
            Cancel
          </DialogClose>
          <Button
            onClick={() => rotateMutation.mutate()}
            disabled={rotateMutation.isPending || inviteLinks.length === 0}
            variant="outline"
            aria-busy={rotateMutation.isPending}
            className="w-full sm:w-auto"
          >
            <PendingContent
              pending={rotateMutation.isPending}
              idle="Rotate link"
              busy={
                <Loader2
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              }
            />
          </Button>
          <Button
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending}
            className="w-full gap-2 sm:w-auto"
          >
            {createMutation.isPending ? (
              <Loader2 className="animate-spin motion-reduce:animate-none" />
            ) : (
              <PlusSquare />
            )}
            Create new link
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InviteLinkDialog;
