import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";
import { withRouteTiming } from "@/lib/route-timing";

export const maxDuration = 10;

const handlers = toNextJsHandler(auth);

export const GET = withRouteTiming("/api/auth", handlers.GET);
export const POST = withRouteTiming("/api/auth", handlers.POST);
