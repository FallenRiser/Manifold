"use client";

import { usePathname } from "next/navigation";
import { USUAL_NAMES } from "@/lib/usualNames";

/** One quiet line under a page's introduction: what books and tests call this (src/lib/usualNames.ts). */
export function UsualNames() {
  const at = usePathname()?.replace(/\/$/, ""), names = at ? USUAL_NAMES[at] : undefined;
  if (!names) return null;
  return <p className="usual-names"><span>In books</span>{names.map((n) => <b key={n}>{n}</b>)}</p>;
}
