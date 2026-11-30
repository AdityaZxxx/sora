import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { listRecurringItems } from "@/lib/recurring";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/recurring-items", async (result) => {
    const items = await listRecurringItems(result.wallet.id);
    return jsonReadResponse(request, items);
  });
}
