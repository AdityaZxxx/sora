import type { Metadata } from "next";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Wallet not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center py-12 px-safe">
      <Card className="w-[min(400px,calc(100vw-2rem))]">
        <CardHeader>
          <CardTitle className="text-xl">Wallet not found</CardTitle>
          <CardDescription>
            We could not find this wallet. The invite link may have expired, or
            you may no longer be a member.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            nativeButton={false}
            render={<Link href="/" />}
          >
            Go to dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
