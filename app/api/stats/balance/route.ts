import {
  dateRangeFromParams,
  jsonReadResponse,
  withWalletRoute,
} from "@/lib/api-route";
import { getBalanceStats } from "@/lib/transactions";

export const maxDuration = 10;

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  return withWalletRoute("/api/stats/balance", async (result) => {
    const range = dateRangeFromParams(searchParams);

    const stats = await getBalanceStats(result.wallet.id, range.from, range.to);

    return jsonReadResponse(request, stats);
  });
}
