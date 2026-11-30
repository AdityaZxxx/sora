import {
  dateRangeFromParams,
  jsonReadResponse,
  withWalletRoute,
} from "@/lib/api-route";
import { getCategoriesStats } from "@/lib/transactions";

export const maxDuration = 10;

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  return withWalletRoute("/api/stats/categories", async (result) => {
    const range = dateRangeFromParams(searchParams);

    const stats = await getCategoriesStats(
      result.wallet.id,
      range.from,
      range.to,
    );
    return jsonReadResponse(request, stats);
  });
}
