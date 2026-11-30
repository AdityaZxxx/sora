import { withWalletRoute } from "@/lib/api-route";
import { SSE_HEARTBEAT_INTERVAL } from "@/lib/constants";
import { subscribeToWalletChanges } from "@/lib/realtime";

export const maxDuration = 10;

export function GET(request: Request) {
  return withWalletRoute("/api/events", (context) => {
    const walletId = context.caller.walletId;
    const userId = context.caller.userId;
    const encoder = new TextEncoder();
    let cleanup: (() => void) | undefined;
    let unsubscribe: (() => void) | undefined;
    let heartbeat: ReturnType<typeof setInterval> | undefined;
    let closed = false;

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (payload: string) => {
          if (!closed) {
            controller.enqueue(encoder.encode(payload));
          }
        };

        const close = () => {
          if (closed) {
            return;
          }
          closed = true;
          unsubscribe?.();
          if (heartbeat) {
            clearInterval(heartbeat);
          }
          request.signal.removeEventListener("abort", close);
          controller.close();
        };

        cleanup = close;
        request.signal.addEventListener("abort", close, { once: true });

        try {
          const stop = await subscribeToWalletChanges(
            walletId,
            (change) => {
              if (change.recipientId && change.recipientId !== userId) {
                return;
              }
              if (!closed) {
                send(`data: ${JSON.stringify(change)}\n\n`);
              }
            },
            close,
          );
          if (closed) {
            stop();
            return;
          }
          unsubscribe = stop;
          heartbeat = setInterval(
            () => send(": keepalive\n\n"),
            SSE_HEARTBEAT_INTERVAL,
          );
        } catch {
          close();
        }
      },
      cancel() {
        cleanup?.();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  });
}
