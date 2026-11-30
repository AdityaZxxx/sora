import { jsonReadResponse, withWalletRoute } from "@/lib/api-route";
import { listNotifications } from "@/lib/notifications";

export const maxDuration = 10;

export async function GET(request: Request) {
  return withWalletRoute("/api/notifications", async (result) => {
    const notifications = await listNotifications(
      result.wallet.id,
      result.session.user.id,
    );
    return jsonReadResponse(request, notifications);
  });
}
