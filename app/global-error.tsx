"use client";

import "./globals.css";

import Link from "next/link";
import { useEffect } from "react";

import { logClientError } from "@/instrumentation-client";
import { getClientRequestId } from "@/lib/client-request-id";
import { errorFields } from "@/lib/error-fields";

const prefersDark = () => {
  if (typeof window === "undefined") {
    return true;
  }

  try {
    const stored = window.localStorage.getItem("theme");
    return stored === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : stored !== "light";
  } catch {
    return true;
  }
};

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const dark = prefersDark();

  useEffect(() => {
    logClientError("client.global-error", {
      ...errorFields(error),
      requestId: getClientRequestId(),
    });
  }, [error]);

  return (
    <html
      lang="en"
      className={dark ? "dark" : undefined}
      style={{ colorScheme: dark ? "dark" : "light" }}
      suppressHydrationWarning
    >
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
        />
        <meta name="theme-color" content={dark ? "#0E0F10" : "#ffffff"} />
        <meta name="color-scheme" content="light dark" />
        <title>Something went wrong | Sora</title>
      </head>
      <body className="mx-auto flex min-h-dvh max-w-7xl items-center justify-center bg-background px-safe text-foreground antialiased">
        <div className="w-[min(400px,calc(100vw-2rem))] rounded-xl border bg-card px-6 py-8 text-center shadow-xs">
          <h1 className="text-xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sora could not load this page. Try again in a moment.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={retry}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-[color,background-color,transform] hover:bg-primary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:scale-[0.97]"
            >
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-10 items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-[color,background-color,transform] hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:scale-[0.97]"
            >
              Go to Sora
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
