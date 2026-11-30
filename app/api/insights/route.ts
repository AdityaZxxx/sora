import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { getMonthlyRollup } from "@/lib/insights";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/insights", async (result) => {
    const months = await getMonthlyRollup(result.wallet.id);
    return jsonReadResponse(request, months);
  });
}

export type GetInsightsResponseType = Awaited<
  ReturnType<typeof getMonthlyRollup>
>;
