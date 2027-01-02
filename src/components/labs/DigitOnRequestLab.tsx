"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/genFacts.json";
import { grid, NETS, through, type Net } from "@/lib/gen";
import { noise } from "./NoiseWalkLab";

// The forger gets sixteen random numbers and an order: which digit? Live, with the trained network of scripts/gan_cases.py, "request".

export const Q = facts.request as unknown as { right: number; "by digit": number[] };
export const order = (seed: number, d: number) => through(NETS.request as Net, [...noise(seed), ...Array.from({ length: 10 }, (_, i) => (i === d ? 1 : 0))]);

export function DigitOnRequestLab() {
  const [d, setD] = useState(3);
  const [s, setS] = useState(1);
  return (
    <LabBox accent="var(--c-dimred)">
      <div className="picks" role="group" aria-label="order a digit">{Array.from({ length: 10 }, (_, i) => <button key={i} className={`pick${d === i ? " on" : ""}`} aria-pressed={d === i} onClick={() => setD(i)} style={{ ["--ask" as string]: "var(--lab)", ...(d === i ? {} : { background: "var(--surface-2)" }) }}>{i}</button>)}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(84px, 1fr))", gap: 11, margin: "15px 0" }}>{Array.from({ length: 6 }, (_, i) => <Photo key={i} grid={grid(order(s * 10 + i, d))} max={1} label={`a made-up ${d}`} />)}</div>
      <button className="pick" onClick={() => setS(s + 1)} style={{ background: "var(--surface-2)", marginBottom: 14 }}>other random numbers</button>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 6 }}>The same random numbers, all ten digits:</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 5, marginBottom: 14 }}>{Array.from({ length: 10 }, (_, i) => <Photo key={i} grid={grid(order(s * 10, i))} max={1} label={`a made-up ${i}`} style={{ borderRadius: 6 }} />)}</div>
      <div style={row}><Tile label={`a ${d} was ordered, and read as a ${d}`} value={pct(Q["by digit"][d])} color={Q["by digit"][d] > 0.9 ? "var(--good)" : "var(--bad)"} /><Tile label="all ten digits" value={pct(Q.right, 1)} note="read by a separate classifier" /></div>
      <div role="status" style={say}>In each row of ten, only the order changes, the random numbers stay. Look at whether they share a style: how thick the stroke is, or how it leans.</div>
    </LabBox>
  );
}
