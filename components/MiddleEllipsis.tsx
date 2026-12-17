"use client";

import { useEffect, useRef, useState } from "react";

const ELLIPSIS = "\u2026";

type Measure = (value: string) => number;

export function middleTruncate(
  text: string,
  maxWidth: number,
  measure: Measure,
) {
  if (maxWidth <= 0) return text;
  if (measure(text) <= maxWidth) return text;
  if (measure(ELLIPSIS) > maxWidth) return ELLIPSIS;

  const characters = Array.from(text);
  for (let keep = characters.length - 1; keep >= 2; keep -= 1) {
    const startCount = Math.ceil(keep / 2);
    const endCount = keep - startCount;
    const candidate = `${characters.slice(0, startCount).join("")}${ELLIPSIS}${characters.slice(characters.length - endCount).join("")}`;
    if (measure(candidate) <= maxWidth) return candidate;
  }

  return ELLIPSIS;
}

export default function MiddleEllipsis({ text }: { text: string }) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;

    const update = () => {
      const style = getComputedStyle(element);
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const next = middleTruncate(
        text,
        element.clientWidth,
        (value) => context.measureText(value).width,
      );
      setDisplay((previous) => (previous === next ? previous : next));
    };

    const observer = new ResizeObserver(update);
    observer.observe(element);

    const controller = new AbortController();
    void (async () => {
      await document.fonts.ready;
      if (!controller.signal.aborted) update();
    })();

    return () => {
      controller.abort();
      observer.disconnect();
    };
  }, [text]);

  return (
    <span ref={elementRef} className="block min-w-0 flex-1 truncate">
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
