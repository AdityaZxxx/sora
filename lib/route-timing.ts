import { logInfo, type LogOutcome } from "@/lib/log";

/** A `route.start` with no matching `route.timing` means the invocation was killed. */
export async function timeRoute<T>(
  route: string,
  operation: () => Promise<T> | T,
): Promise<T> {
  logInfo("route.start", { route });
  const startedAt = Date.now();
  let outcome: LogOutcome = "ok";
  try {
    return await operation();
  } catch (cause) {
    outcome = "failed";
    throw cause;
  } finally {
    logInfo("route.timing", {
      route,
      outcome,
      durationMs: Date.now() - startedAt,
    });
  }
}

export function withRouteTiming<Args extends unknown[], Result>(
  route: string,
  handler: (...args: Args) => Result | Promise<Result>,
): (...args: Args) => Promise<Result> {
  return (...args: Args) => timeRoute(route, () => handler(...args));
}
