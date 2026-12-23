export interface SubtitleLine {
  start: number;
  end: number;
  en: string;
  ka: string;
}

/** Reads "start | end | English | Georgian" lines. Returns the number of the first bad line instead when there is one. */
export function parseSubtitles(source: string): SubtitleLine[] | { badLine: number } {
  const lines: SubtitleLine[] = [];
  for (const [i, row] of source.split("\n").entries()) {
    if (!row.trim()) continue;
    const parts = row.split("|").map((p) => p.trim());
    const [start, end] = [Number(parts[0] || NaN), Number(parts[1] || NaN)];
    if (parts.length !== 4 || !(start >= 0 && end > start) || !parts[2] || !parts[3] || start < (lines.at(-1)?.start ?? 0)) return { badLine: i + 1 };
    lines.push({ start, end, en: parts[2], ka: parts[3] });
  }
  return lines;
}
