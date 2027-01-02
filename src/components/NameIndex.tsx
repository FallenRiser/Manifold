"use client";

import Link from "next/link";
import { useState } from "react";

export type NameRow = { name: string; title: string; track: string; href: string };

/** every standard name on the site, with the page that explains it, and a box to narrow the list down */
export function NameIndex({ rows }: { rows: NameRow[] }) {
  const [q, setQ] = useState(""), want = q.trim().toLowerCase(), show = rows.filter((r) => !want || `${r.name} ${r.title} ${r.track}`.toLowerCase().includes(want));
  return (
    <div style={{ margin: "1.4rem 0" }}>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name, such as teacher forcing" aria-label="Search the names" style={{ width: "100%", fontSize: 16, padding: "11px 14px", borderRadius: 12, border: "1px solid var(--border-strong)", background: "var(--surface)", color: "var(--ink)" }} />
      <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "8px 2px 6px" }}>{show.length === rows.length ? `${rows.length} names` : `${show.length} of ${rows.length} names`}</p>
      <ul className="name-index">
        {show.map((r) => <li key={r.name + r.href}><b>{r.name}</b><span><Link href={r.href}>{r.title}</Link><small>{r.track}</small></span></li>)}
      </ul>
      {show.length === 0 && <p style={{ color: "var(--muted)" }}>Nothing with that name. Try a shorter piece of it, or the search at the top of the page, which knows all titles too.</p>}
    </div>
  );
}
