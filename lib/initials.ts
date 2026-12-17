const SUFFIXES = new Set(["jr", "jr.", "sr", "sr.", "ii", "iii", "iv", "v"]);

function graphemes(value: string) {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    return Array.from(segmenter.segment(value), (entry) => entry.segment);
  }
  return Array.from(value);
}

function firstGrapheme(value: string) {
  return graphemes(value.trim())[0] ?? "";
}

export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";

  const meaningful = words.filter((word) => !SUFFIXES.has(word.toLowerCase()));
  const source = meaningful.length > 0 ? meaningful : words;
  const first = source[0] ?? "";
  const last = source.length > 1 ? (source.at(-1) ?? "") : "";
  const firstGlyph = firstGrapheme(first);
  const lastGlyph = last ? firstGrapheme(last) : "";
  const combined =
    firstGlyph === lastGlyph ? firstGlyph : `${firstGlyph}${lastGlyph}`;
  return combined.toUpperCase() || "?";
}
