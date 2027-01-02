const r2 = (n: number) => Math.round(n * 100) / 100;

// Pictures of text for the Language & sequences family: a sentence cut into pieces, a table of counts, a list of bars.
// No state, so pages and labs both use them. The colour is the page's own unless `ink` says otherwise.

const INK = "var(--fam-mark, var(--mark-regression))";

/** A text cut into pieces. `on` marks some of them, `under` writes something small below each. */
export function Strip({ items, on, under, ink = INK, label }: { items: string[]; on?: (w: string, i: number) => boolean; under?: (string | number)[]; ink?: string; label?: string }) {
  return (
    <div role="group" aria-label={label ?? `pieces: ${items.join(", ")}`} style={{ display: "flex", flexWrap: "wrap", gap: "7px 5px", margin: "10px 0" }}>
      {items.map((w, i) => {
        const hot = on?.(w, i);
        return (
          <span key={i} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1.3 }}>
            <span style={{ font: "15px/1.45 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", color: "var(--ink)", padding: "2px 8px 3px", borderRadius: 7, whiteSpace: "pre", background: hot ? `color-mix(in srgb, ${ink} 30%, var(--surface))` : "var(--surface-2)", boxShadow: `inset 0 0 0 1px ${hot ? ink : "var(--border-strong)"}` }}>{w}</span>
            {under && <span style={{ fontSize: 12.5, color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>{under[i]}</span>}
          </span>
        );
      })}
    </div>
  );
}

/** Rows of numbers under words. Zeros are pale, so that what is there stands out. */
export function Counts({ cols, rows, on, digits, corner = "", caption }: { cols: React.ReactNode[]; rows: { name: React.ReactNode; cells: (number | string)[] }[]; on?: (row: number, col: number) => boolean; digits?: number; corner?: React.ReactNode; caption?: string }) {
  return (
    <div className="rowtable" style={{ ["--ask" as string]: INK }}>
      <table aria-label={caption}>
        <thead><tr><th scope="col">{corner}</th>{cols.map((c, i) => <th key={i} scope="col" style={{ textAlign: "right", paddingRight: 9 }}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row" style={{ fontWeight: 600, background: "none", borderBottom: "1px solid var(--border)" }}>{r.name}</th>
              {r.cells.map((v, j) => <td key={j} style={{ textAlign: "right", paddingRight: 9, color: v === 0 || v === "0" ? "var(--faint)" : "var(--ink)", background: on?.(i, j) ? `color-mix(in srgb, ${INK} 24%, var(--surface))` : undefined }}>{typeof v === "number" && digits !== undefined && v !== 0 ? v.toFixed(digits).replace("-", "\u2212") : v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A small table in the reading text. `nums` are the columns that hold numbers, `on` marks a row. */
export function Facts({ head, rows, nums = [], on }: { head: React.ReactNode[]; rows: React.ReactNode[][]; nums?: number[]; on?: number }) {
  const cls = (j: number) => (nums.includes(j) ? "num" : undefined);
  return (
    <div className="facts">
      <table>
        <thead><tr>{head.map((h, j) => <th key={j} scope="col" className={cls(j)}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((q, i) => <tr key={i} className={on === i ? "on" : undefined}>{q.map((v, j) => <td key={j} className={cls(j)}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Names with a bar and a number each. `top` is the value of a full bar. */
export function Bars({ rows, top, show = (v) => String(v), ink = INK, wide = 96 }: { rows: { name: string; value: number; dim?: boolean; note?: string }[]; top: number; show?: (v: number) => string; ink?: string; wide?: number }) {
  return (
    <div style={{ display: "grid", gap: 6, margin: "10px 0" }}>
      {rows.map((q, i) => (
        <div key={q.name + i} style={{ display: "grid", gridTemplateColumns: `${wide}px minmax(0, 1fr) auto`, alignItems: "center", gap: 10, fontSize: 14, color: q.dim ? "var(--muted)" : "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
          <span style={{ overflowWrap: "anywhere", lineHeight: 1.25 }}>{q.name}</span>
          <span style={{ height: 13, borderRadius: 4, background: "var(--surface-2)", overflow: "hidden" }}>
            <span style={{ display: "block", height: "100%", width: `${r2(Math.max(0, Math.min(1, q.value / top)) * 100)}%`, background: ink, opacity: q.dim ? 0.4 : 1, borderRadius: 4, transition: "width var(--t-2) var(--glide)" }} />
          </span>
          <span style={{ minWidth: 40, textAlign: "right" }}>{show(q.value)}{q.note && <span style={{ color: "var(--muted)" }}> {q.note}</span>}</span>
        </div>
      ))}
    </div>
  );
}
