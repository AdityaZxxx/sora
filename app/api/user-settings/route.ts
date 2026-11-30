import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import prisma from "@/lib/prisma";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/user-settings", async (result) => {
    const wallet = await prisma.wallet.findUnique({
      where: { id: result.wallet.id },
      select: {
        id: true,
        name: true,
        currency: true,
        createdAt: true,
      },
    });
    return jsonReadResponse(request, wallet);
  });
}
