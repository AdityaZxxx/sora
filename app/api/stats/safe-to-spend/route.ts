import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { getSafeToSpend } from "@/lib/budgets";

export const maxDuration = 10;

export async function GET(request: Request): Promise<Response> {
  return withWalletRoute("/api/stats/safe-to-spend", async (result) => {
    const safeToSpend = await getSafeToSpend(result.wallet.id);
    return jsonReadResponse(request, safeToSpend);
  });
}
