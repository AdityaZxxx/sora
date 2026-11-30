import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { listMembers } from "@/lib/members";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/members", async (result) => {
    const members = await listMembers(result.wallet.id);
    return jsonReadResponse(request, members);
  });
}
