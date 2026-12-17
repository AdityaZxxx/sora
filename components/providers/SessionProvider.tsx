"use client";

import type { ReactNode } from "react";

import { createContext, useContext, useState } from "react";

import { authClient } from "@/lib/auth-client";

type SessionData = typeof authClient.$Infer.Session;

type SessionValue = {
  data: SessionData | null;
  error: null;
  isPending: boolean;
  isRefetching: boolean;
  refetch: () => Promise<void>;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SeededSessionProvider({
  session,
  children,
}: {
  session: SessionData | null;
  children: ReactNode;
}) {
  const [override, setOverride] = useState<SessionData | null | undefined>(
    undefined,
  );
  const current = override !== undefined ? override : session;

  const refetch = async () => {
    const { data } = await authClient.getSession();
    setOverride(data ?? null);
  };

  return (
    <SessionContext.Provider
      value={{
        data: current,
        error: null,
        isPending: false,
        isRefetching: false,
        refetch,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within SeededSessionProvider");
  }
  return context;
}
