// The stored trays and network answers for the labs of "Seeing more than a label", written by scripts/see_cases.py.
import raw from "@/data/seeNets.json";
import type { Tray } from "@/lib/boxes";

const N = raw as unknown as Record<string, unknown>;
export const trays = (name: "spread out" | "crowded") => N[`trays ${name}`] as Tray[];
export const stored = <T,>(name: string) => N[name] as T;
export const pixels = (s: string[]) => s.map((r) => [...r].map((c) => "0123456789abcdefg".indexOf(c) / 16));

