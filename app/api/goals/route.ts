import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { getGoalsWithProgress } from "@/lib/goals";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/goals", async (result) => {
    const goals = await getGoalsWithProgress(result.wallet.id);
    return jsonReadResponse(request, goals);
  });
}
