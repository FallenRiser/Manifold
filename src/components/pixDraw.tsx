"use client";

import { useEffect, useRef } from "react";
import type { Grid } from "@/lib/convo";

// Pictures made of pixels for the Images family: a large one on a canvas, a small one as a grid of cells with numbers.

/** A picture from 0 (black) to 1 (white). With `signed`, 0 is grey, minus is orange and plus is blue. */
export function Photo({ grid, signed, label, max, style }: { grid: Grid; signed?: boolean; label: string; max?: number; style?: React.CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null), h = grid.length, w = grid[0].length;
  useEffect(() => {
    const c = ref.current?.getContext("2d"); if (!c) return;
    const im = c.createImageData(w, h), top = max ?? Math.max(1e-6, ...grid.map((r) => Math.max(...r.map(Math.abs))));
    grid.forEach((r, y) => r.forEach((v, x) => {
      const i = (y * w + x) * 4, a = Math.max(-1, Math.min(1, v / (signed ? top : max ?? 1)));
      const rgb = signed ? (a >= 0 ? [38 - 6 * a, 38 + 92 * a, 44 + 211 * a] : [38 - 217 * a, 38 - 82 * a, 44 + 12 * a]) : [255 * Math.max(0, a), 255 * Math.max(0, a), 255 * Math.max(0, a)];
      im.data[i] = rgb[0]; im.data[i + 1] = rgb[1]; im.data[i + 2] = rgb[2]; im.data[i + 3] = 255;
    }));
    c.putImageData(im, 0, 0);
  }, [grid, signed, max, h, w]);
  return <canvas ref={ref} width={w} height={h} role="img" aria-label={label} style={{ width: "100%", display: "block", imageRendering: "pixelated", borderRadius: 10, background: "#000", ...style }} />;
}

/** The same in colour: red, green and blue. */
export function ColourPhoto({ rgb, on = [true, true, true], label }: { rgb: Grid[]; on?: boolean[]; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null), h = rgb[0].length, w = rgb[0][0].length, key = on.join();
  useEffect(() => {
    const c = ref.current?.getContext("2d"); if (!c) return;
    const im = c.createImageData(w, h), show = key.split(",").map((v) => v === "true");
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; for (let k = 0; k < 3; k++) im.data[i + k] = show[k] ? rgb[k][y][x] * 255 : 0; im.data[i + 3] = 255; }
    c.putImageData(im, 0, 0);
  }, [rgb, key, h, w]);
  return <canvas ref={ref} width={w} height={h} role="img" aria-label={label} style={{ width: "100%", display: "block", imageRendering: "pixelated", borderRadius: 10 }} />;
}

/** Cells with numbers. Brightness goes from 0 to `top`; `mark` frames some of them, `onCell` makes them clickable. */
export function Cells({ grid, top = 1, digits = 0, numbers = true, mark, faint, onCell, signed, label, wide = 34 }: { grid: Grid; top?: number; digits?: number; numbers?: boolean; mark?: (y: number, x: number) => boolean; faint?: (y: number, x: number) => boolean; onCell?: (y: number, x: number) => void; signed?: boolean; label: string; wide?: number }) {
  const w = grid[0].length, Tag = onCell ? "button" : "span";
  return (
    <div role="group" aria-label={label} style={{ display: "grid", gridTemplateColumns: `repeat(${w}, minmax(0, ${wide}px))`, gap: 2, width: "100%", maxWidth: w * (wide + 2) }}>
      {grid.map((r, y) => r.map((v, x) => {
        const a = Math.max(0, Math.min(1, Math.abs(v) / top)), ink = signed ? (v >= 0 ? "var(--lab)" : "var(--mark-neural)") : "var(--ink)";
        return <Tag key={`${y}-${x}`} aria-label={onCell ? `row ${y + 1}, column ${x + 1}: ${v}` : undefined} onClick={onCell ? () => onCell(y, x) : undefined} style={{ aspectRatio: "1", border: "none", padding: 0, borderRadius: 4, display: "grid", placeItems: "center", minWidth: 0, fontSize: Math.min(13.5, wide * 0.4), fontVariantNumeric: "tabular-nums", cursor: onCell ? "pointer" : undefined, opacity: faint?.(y, x) ? 0.35 : 1, color: !signed && a > 0.55 ? "var(--canvas)" : "var(--ink)", background: `color-mix(in srgb, ${ink} ${Math.round(a * (signed ? 62 : 88))}%, var(--surface-2))`, boxShadow: mark?.(y, x) ? "inset 0 0 0 2.5px var(--mark-neural)" : undefined, transition: "background var(--t-1) linear" }}>{numbers ? v.toFixed(digits).replace("-", "\u2212") : ""}</Tag>;
      }))}
    </div>
  );
}
