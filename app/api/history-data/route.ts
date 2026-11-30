import { z } from "zod";

import {
  jsonReadResponse,
  parseQueryParams,
  withWalletRoute,
} from "@/lib/api-route";
import { getHistoryData } from "@/lib/history";

export const maxDuration = 10;

const getHistoryDataSchema = z.object({
  timeframe: z.enum(["month", "year"]),
  month: z.coerce.number().min(0).max(11).default(0),
  year: z.coerce.number().min(2000).max(3000),
});

export async function GET(request: Request) {
  return withWalletRoute("/api/history-data", async (result) => {
    const { searchParams } = new URL(request.url);
    const timeframe = searchParams.get("timeframe");
    const year = searchParams.get("year");
    const month = searchParams.get("month");

    const queryParams = parseQueryParams(getHistoryDataSchema, {
      timeframe,
      month,
      year,
    });

    const data = await getHistoryData(result.wallet.id, queryParams.timeframe, {
      month: queryParams.month,
      year: queryParams.year,
    });

    return jsonReadResponse(request, data);
  });
}

export type { GetHistoryDataResponseType } from "@/lib/history";
