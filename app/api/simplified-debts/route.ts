import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { getSimplifiedTransfers } from "@/lib/balances";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/simplified-debts", async (result) => {
    const transfers = await getSimplifiedTransfers(result.wallet.id);

    return jsonReadResponse(request, transfers);
  });
}
