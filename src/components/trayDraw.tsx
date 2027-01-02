"use client";

import { Photo } from "@/components/pixDraw";
import { pixels } from "@/lib/trays";

// The tray of "Seeing more than a label": a picture of 32 by 32 pixels with boxes on top.

export type Drawn = { b: readonly number[]; ink: string; faint?: boolean; text?: string; dash?: boolean };

export function TrayPicture({ px, boxes, label, side = 32, children }: { px: string[]; boxes: Drawn[]; label: string; side?: number; children?: React.ReactNode }) {
  return (
    <div style={{ position: "relative", borderRadius: 12, overflow: "hidden" }}>
      <Photo grid={pixels(px)} max={1} label={label} style={{ borderRadius: 0 }} />
      <svg viewBox={`0 0 ${side} ${side}`} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {boxes.map((d, i) => <rect key={i} x={d.b[0]} y={d.b[1]} width={Math.max(0, d.b[2] - d.b[0])} height={Math.max(0, d.b[3] - d.b[1])} fill="none" stroke={d.ink} strokeWidth={d.faint ? 0.18 : 0.38} strokeDasharray={d.dash ? "1 0.6" : undefined} opacity={d.faint ? 0.6 : 1} />)}
        {boxes.filter((d) => d.text).map((d, i) => <g key={`t${i}`}><rect x={d.b[0]} y={Math.max(0, d.b[1] - 3)} width={2.6} height={3} fill={d.ink} /><text x={d.b[0] + 1.3} y={Math.max(0, d.b[1] - 3) + 2.4} fontSize={2.6} fontWeight={700} textAnchor="middle" fill="#111">{d.text}</text></g>)}
        {children}
      </svg>
    </div>
  );
}
