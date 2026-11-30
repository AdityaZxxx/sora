import { jsonReadResponse, unauthorized } from "@/lib/api-route";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { withRouteTiming } from "@/lib/route-timing";

export const maxDuration = 10;

async function handleGET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const memberships = await prisma.walletMembership.findMany({
    where: { userId: session.user.id, leftAt: null },
    select: { walletId: true, role: true },
  });
  return jsonReadResponse(
    request,
    Object.fromEntries(
      memberships.map((membership) => [membership.walletId, membership.role]),
    ),
  );
}

export const GET = withRouteTiming("/api/account/wallet-roles", handleGET);
