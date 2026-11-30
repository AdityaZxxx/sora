import { jsonReadResponse, unauthorized } from "@/lib/api-route";
import { listApiTokens } from "@/lib/api-token";
import { getSession } from "@/lib/auth";
import { withRouteTiming } from "@/lib/route-timing";

export const maxDuration = 10;

async function handleGET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();
  const tokens = await listApiTokens(session.user.id);
  return jsonReadResponse(request, tokens);
}

export const GET = withRouteTiming("/api/account/api-tokens", handleGET);
