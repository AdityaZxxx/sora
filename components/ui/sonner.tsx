"use client";

import type { ToasterProps } from "sonner";

import { cn } from "cn";
import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

const toasterStyle = {
  "--normal-bg": "var(--popover)",
  "--normal-text": "var(--popover-foreground)",
  "--normal-border": "var(--border)",
  "--border-radius": "var(--radius)",
} as React.CSSProperties;

const toasterClass =
  "[&_[data-sonner-toast]]:transition-[transform,opacity,height,box-shadow]! [&_[data-sonner-toast]]:duration-200! [&_[data-sonner-toast]]:ease-out!";

const Toaster = ({ className, style, ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className={cn("toaster group", toasterClass, className)}
      style={{ ...toasterStyle, ...style }}
      {...props}
    />
  );
};

export { Toaster };
