import { useQuery } from "@tanstack/react-query";

import { POLL_INTERVAL, QUERY_STALE_TIME } from "@/lib/constants";
import { fetchReadJson } from "@/lib/fetch-json";
import { queryKeys } from "@/lib/query-keys";

export type WalletsResponse = {
  active: { id: string };
  wallets: {
    id: string;
    name: string | null;
    currency: string | null;
    memberCount: number;
    isPersonal: boolean;
    agentAccessEnabled: boolean;
    joinedAt: string;
  }[];
};

export function useWallets() {
  return useQuery<WalletsResponse>({
    queryKey: queryKeys.wallets,
    queryFn: () =>
      fetchReadJson<WalletsResponse>("/api/wallets", "Failed to load wallets"),
    staleTime: QUERY_STALE_TIME,
    refetchInterval: POLL_INTERVAL,
    refetchOnWindowFocus: true,
  });
}

export function useActiveWallet() {
  const query = useWallets();
  const active = query.data?.wallets.find(
    (wallet) => wallet.id === query.data?.active.id,
  );
  return { ...query, active };
}
