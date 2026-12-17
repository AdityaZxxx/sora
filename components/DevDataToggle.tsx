"use client";

import { usePathname, useSearchParams } from "next/navigation";

import {
  DEV_DATA_MODES,
  DEV_DATA_PARAM,
  isDevEnvironment,
  type DevDataMode,
} from "@/lib/dev-data-mode";

const labels: Record<DevDataMode, string> = {
  demo: "Demo",
  worst: "Worst case",
  empty: "Empty",
  one: "One",
  huge: "1,000 rows",
};

export default function DevDataToggle() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (!isDevEnvironment()) return null;

  const raw = searchParams.get(DEV_DATA_PARAM);
  const active: DevDataMode = DEV_DATA_MODES.includes(raw as DevDataMode)
    ? (raw as DevDataMode)
    : "demo";

  const select = (mode: DevDataMode) => {
    const params = new URLSearchParams(searchParams.toString());
    if (mode === "demo") {
      params.delete(DEV_DATA_PARAM);
    } else {
      params.set(DEV_DATA_PARAM, mode);
    }
    const query = params.toString();
    window.location.assign(`${pathname}${query ? `?${query}` : ""}`);
  };

  return (
    <div
      role="group"
      aria-label="Dev data fixture"
      className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] left-1/2 z-40 flex max-w-[calc(100vw-0.75rem)] -translate-x-1/2 items-center gap-0.5 overflow-x-auto overscroll-x-contain rounded-full bg-zinc-700/95 p-1 text-[11px] shadow-lg sm:bottom-4 sm:text-xs"
      style={{ fontFamily: "system-ui, sans-serif" }}
    >
      {DEV_DATA_MODES.map((mode) => {
        const isActive = mode === active;
        return (
          <button
            key={mode}
            type="button"
            aria-pressed={isActive}
            onClick={() => select(mode)}
            className={
              isActive
                ? "shrink-0 rounded-full bg-white px-2 py-1 font-medium whitespace-nowrap text-zinc-900 sm:px-2.5"
                : "shrink-0 rounded-full px-2 py-1 whitespace-nowrap text-zinc-200 hover:text-white sm:px-2.5"
            }
          >
            {labels[mode]}
          </button>
        );
      })}
    </div>
  );
}
