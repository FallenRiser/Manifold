// The small networks of the generative-models family, run live in the browser. Weights: src/data/genNets.json, written by
// scripts/gen_cases.py and gan_cases.py. Each layer is [table, border, bend after it].
import nets from "@/data/genNets.json";
import { grid, through, type Net } from "./mlp";

export { grid, through };
export type { Net };

export const NETS = nets as unknown as Record<string, unknown>;

/** 64 numbers as 8 rows, rounded so that server and browser draw the same */
export const wrong = (a: number[], b: number[]) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length;
export type CodeMap = { enc: Net; dec: Net; z: [number, number][]; y: number[] };
export const codeMap = (kind: "squeezed only" | "with a bell curve") => NETS[`map ${kind}`] as CodeMap;
/** ten inks for ten digits, evenly round the colour circle */
export const digitInk = (d: number) => `hsl(${d * 36 + 14} 68% 52%)`;
