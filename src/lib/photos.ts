import raw from "@/data/photos.json";
import type { Grid } from "@/lib/convo";

// Two photographs without copyright restrictions (CC0), shrunk for the labs: Chelsea the cat, by Stefan van der Walt, and a
// cup of coffee, by Rachel Michetti. Values from 0 (black) to 1 (white).
type Photo = { h: number; w: number; px: string; rgb: string };
const P = raw as unknown as Record<"cat" | "cup", Photo>;
const bytes = (s: string) => { const t = atob(s); return Uint8Array.from({ length: t.length }, (_, i) => t.charCodeAt(i)); };
export const grey = (name: "cat" | "cup"): Grid => { const { h, w, px } = P[name], b = bytes(px); return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => b[y * w + x] / 255)); };
/** red, green and blue as three pictures */
export const colours = (name: "cat" | "cup"): Grid[] => { const { h, w, rgb } = P[name], b = bytes(rgb); return [0, 1, 2].map((c) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => b[(y * w + x) * 3 + c] / 255))); };
