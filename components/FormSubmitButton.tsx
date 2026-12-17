"use client";

import type { ComponentProps, ReactNode } from "react";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import { PendingContent } from "@/components/PendingContent";
import { Button } from "@/components/ui/button";

type Props = Omit<ComponentProps<typeof Button>, "children"> & {
  children: ReactNode;
  pendingLabel?: string;
};

export function FormSubmitButton({
  children,
  pendingLabel,
  disabled,
  ...props
}: Props) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending || disabled} {...props}>
      <PendingContent
        pending={pending}
        idle={children}
        busy={
          <>
            <Loader2
              className="animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            {pendingLabel ?? children}
          </>
        }
      />
    </Button>
  );
}
