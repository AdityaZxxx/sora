"use client";

import { LogOut } from "lucide-react";

import { useSession } from "@/components/providers/SessionProvider";
import { initials } from "@/lib/initials";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { useSignOut } from "./use-sign-out";

export default function UserMenu() {
  const { data: session } = useSession();
  const signOut = useSignOut();

  if (!session) {
    return null;
  }

  return (
    <Tooltip>
      <DropdownMenu>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Open user menu"
                  className="rounded-full ring-offset-background transition-transform duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:scale-95"
                />
              }
            />
          }
        >
          <Avatar className="h-8 w-8">
            <AvatarImage src={session.user.image ?? undefined} />
            <AvatarFallback>{initials(session.user.name)}</AvatarFallback>
          </Avatar>
        </TooltipTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex flex-col">
              <Tooltip>
                <TooltipTrigger
                  render={<span className="truncate font-medium" />}
                >
                  {session.user.name}
                </TooltipTrigger>
                <TooltipContent>{session.user.name}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span className="truncate text-xs font-normal text-muted-foreground" />
                  }
                >
                  {session.user.email}
                </TooltipTrigger>
                <TooltipContent>{session.user.email}</TooltipContent>
              </Tooltip>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <TooltipContent>Account</TooltipContent>
    </Tooltip>
  );
}
