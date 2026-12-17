"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

const LIGHT_THEME_COLOR = "#ffffff";
const DARK_THEME_COLOR = "#0E0F10";

export default function ThemeColorSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const color =
      resolvedTheme === "light" ? LIGHT_THEME_COLOR : DARK_THEME_COLOR;
    const metaTags = document.querySelectorAll<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    for (const meta of metaTags) {
      meta.content = color;
    }
  }, [resolvedTheme]);

  return null;
}
