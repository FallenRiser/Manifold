"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { TrayPicture } from "@/components/trayDraw";
import { iou, oneEach } from "@/lib/boxes";
import { trays } from "@/lib/trays";

// What the finder really says: many boxes for each thing. The surest one stays and throws out whoever overlaps it too much.
// Real answers of a trained network on trays it has never seen (scripts/see_cases.py, part "boxes").

export function counted(kind: "spread out" | "crowded", i: number, least: number, limit: number) {
  const t = trays(kind)[i], F = t.raw.filter((f) => f[4] >= least), { keep, by } = oneEach(F, limit), got = new Set<number>();
  for (const k of keep) { const j = t.true.map((b, n) => [iou(F[k], b), n] as const).filter(([v, n]) => v >= 0.5 && !got.has(n) && t.true[n][4] === F[k][5]).sort((a, b) => b[0] - a[0])[0]; if (j) got.add(j[1]); }
  return { t, F, keep, by, found: got.size, extra: keep.length - got.size };
}

export function OneBoxEachLab() {
  const [kind, setKind] = useState<"spread out" | "crowded">("spread out");
  const [i, setI] = useState(0);
  const [limit, setLimit] = useState(1);
  const [least, setLeast] = useState(0.3);
  const q = counted(kind, i, least, limit), n = q.t.true.length;
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="trays" value={kind} options={[["spread out", "spread out"], ["crowded", "crowded"]] as const} onChange={setKind} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginTop: 14 }}>
        <div style={{ flex: "1 1 250px", maxWidth: 330, margin: "0 auto" }}><TrayPicture px={q.t.px} label={`a tray with ${n} digits and ${q.keep.length} boxes`} boxes={q.F.map((f, k) => ({ b: f, ink: q.keep.includes(k) ? "var(--mark-data)" : "var(--mark-neural)", faint: !q.keep.includes(k), text: q.keep.includes(k) ? String(f[5]) : undefined }))} /></div>
        <div style={{ flex: "1 1 250px" }}>
          <Slider label="another tray" show={i + 1} value={i} min={0} max={trays(kind).length - 1} step={1} onChange={setI} />
          <Slider label="a box goes if it overlaps a surer one by more than" show={limit === 1 ? "never" : pct(limit)} value={limit} min={0} max={1} step={0.05} onChange={setLimit} />
          <Slider label="only boxes at least this sure" show={pct(least)} value={least} min={0.05} max={0.95} step={0.05} onChange={setLeast} />
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label="boxes from the network" value={q.F.length} /><Tile label="boxes that stay" value={q.keep.length} /><Tile label="things found" value={`${q.found} of ${n}`} color={q.found === n ? "var(--good)" : "var(--bad)"} /><Tile label="boxes too many" value={q.extra} color={q.extra ? "var(--bad)" : "var(--good)"} /></div>
      <div role="status" style={say}>{limit === 1 ? "Nobody gets thrown out. Several places in the network have seen the same digit, and each reports it." : q.extra > 0 ? "Some digits are still reported twice, or something is reported that isn’t there." : q.found < n && limit < 0.3 ? "Too strict: two digits that lie close together count as one." : q.found < n ? "Something is missing. Is its box too unsure, or did a neighbour throw it out?" : "One box for each digit. That’s how it should look."}</div>
    </LabBox>
  );
}
