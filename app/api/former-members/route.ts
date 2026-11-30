import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { listFormerMembers } from "@/lib/members";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/former-members", async (result) => {
    const formerMembers = await listFormerMembers(result.wallet.id);
    return jsonReadResponse(request, formerMembers);
  });
}
