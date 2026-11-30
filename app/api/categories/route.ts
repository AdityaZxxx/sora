import type { NextRequest } from "next/server";

import { z } from "zod";

import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { getCategories } from "@/lib/categories";

export const maxDuration = 10;

export async function GET(request: NextRequest) {
  return withWalletRoute("/api/categories", async (result) => {
    const { searchParams } = new URL(request.url);
    const paramType = searchParams.get("type");

    const validator = z.enum(["expense", "income"]).nullable();
    const queryParams = validator.safeParse(paramType);
    if (!queryParams.success) {
      return Response.json(
        {
          message: queryParams.error.issues[0]?.message ?? "Invalid type",
        },
        {
          status: 400,
        },
      );
    }

    const categories = await getCategories(result.wallet.id, queryParams.data);
    return jsonReadResponse(request, categories);
  });
}
