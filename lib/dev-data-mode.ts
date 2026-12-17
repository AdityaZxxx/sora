export const DEV_DATA_HEADER = "x-sora-data";
export const DEV_DATA_PARAM = "data";

export const DEV_DATA_MODES = [
  "demo",
  "worst",
  "empty",
  "one",
  "huge",
] as const;

export type DevDataMode = (typeof DEV_DATA_MODES)[number];

export function parseDevDataMode(
  value: string | null | undefined,
): DevDataMode {
  if (
    value === "worst" ||
    value === "empty" ||
    value === "one" ||
    value === "huge"
  ) {
    return value;
  }
  return "demo";
}

export function isDevEnvironment() {
  return process.env.NODE_ENV !== "production";
}
