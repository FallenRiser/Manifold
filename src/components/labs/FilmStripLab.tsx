"use client";

import { useEffect, useState } from "react";
import { LabBox, Choose, Tile, doIt, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import data from "@/data/more/film.json";

// Four short films of a moving digit (scripts/more_cases.py, part "film"). The middle picture is in the same places for all
// four directions, so on its own it says nothing about the way the digit goes.
type Film = { way: number; film: number[][][] };
const D = data as unknown as { pictures: number; ways: Record<string, { right: number }>; show: Film[] };
const WAY = ["left", "right", "up", "down"], BACK = [1, 0, 3, 2], N = D.pictures;
export function FilmStripLab() {
  const [f, setF] = useState(0), [t, setT] = useState(2), [play, setPlay] = useState(false), [rev, setRev] = useState(0), [guess, setGuess] = useState<number | null>(null), film = D.show[f], P = rev ? [...film.film].reverse() : film.film, truth = rev ? BACK[film.way] : film.way;
  useEffect(() => { if (!play) return; const h = setInterval(() => setT((v) => (v + 1) % N), 260); return () => clearInterval(h); }, [play]);
  const again = (n: number, r = rev) => { setF(n); setRev(r); setGuess(null); setPlay(false); setT(2); };
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="film" value={f} options={D.show.map((_, i) => [i, `film ${i + 1}`] as const)} onChange={(i) => again(i)} />
      <div style={{ height: 8 }} />
      <Choose label="direction of time" value={rev} options={[[0, "forwards"], [1, "backwards"]] as const} onChange={(r) => again(f, r)} />
      <div style={{ display: "grid", gridTemplateColumns: "minmax(120px, 210px) 1fr", gap: 18, alignItems: "center", margin: "14px 0" }}>
        <Photo grid={P[t].map((r) => r.map((v) => v / 9))} label={`picture ${t + 1} of ${N}`} />
        <div>
          <div style={{ fontSize: 14, color: "var(--muted)", marginBottom: 8 }}>picture {t + 1} of {N}. Which way is the digit going?</div>
          <Choose<number> label="your guess" value={guess} options={WAY.map((w, i) => [i, w] as const)} onChange={setGuess} />
          <div style={{ ...row, marginTop: 12 }}><button type="button" style={doIt} onClick={() => setPlay(!play)}>{play ? "Stop" : "Play the film"}</button></div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${N}, 1fr)`, gap: 6 }}>{P.map((p, i) => <button key={i} type="button" onClick={() => { setPlay(false); setT(i); }} aria-label={`show picture ${i + 1}`} style={{ padding: 2, borderRadius: 8, cursor: "pointer", background: "none", border: i === t ? "2px solid var(--lab)" : "2px solid transparent", opacity: play || guess !== null || i === 2 ? 1 : 0.12 }}><Photo grid={p.map((r) => r.map((v) => v / 9))} label={`picture ${i + 1}`} /></button>)}</div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="a network with one picture" value={pct(D.ways["one picture"].right)} note="guessing gets 25%" color="var(--bad)" /><Tile label="a network with all five" value={pct(D.ways["the pictures as channels"].right)} color="var(--good)" /></div>
      <div role="status" style={say}>{guess === null ? "With this one picture, nobody can tell. Guess anyway, or play the film." : guess === truth ? `Right, it goes ${WAY[truth]}.${rev ? " Backwards, the same five pictures are another film." : ""}` : `No, it goes ${WAY[truth]}. Play it and see.`}</div>
    </LabBox>
  );
}
