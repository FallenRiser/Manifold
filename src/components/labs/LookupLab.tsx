"use client";

import { useState } from "react";
import { Snippet } from "@/components/Snippet";

// Where does Python find a.name? In the object's own bag, then in its class, then in the parent class.
// Reading walks up that chain. Writing through an object never does: it always lands in the object.

type Bag = Record<string, string>;
type World = { a: Bag; b: Bag; Puppy: Bag; Dog: Bag };
const START: World = {
  a: { name: "'Rex'" }, b: { name: "'Pip'" },
  Puppy: { sound: "'yip'" },
  Dog: { legs: "4", sound: "'woof'", "speak()": "return self.sound" },
};
const CODE = `class Dog:
    legs = 4
    sound = "woof"
    def __init__(self, name):
        self.name = name
    def speak(self):
        return self.sound

class Puppy(Dog):
    sound = "yip"

a, b = Puppy("Rex"), Puppy("Pip")`;
const ASK = ["name", "sound", "legs", "speak()", "age"];
const WRITES: { text: string; box: keyof World; key: string; val: string | null }[] = [
  { text: "a.legs = 3", box: "a", key: "legs", val: "3" },
  { text: "Dog.legs = 5", box: "Dog", key: "legs", val: "5" },
  { text: "Puppy.sound = 'arf'", box: "Puppy", key: "sound", val: "'arf'" },
  { text: "del a.legs", box: "a", key: "legs", val: null },
];

export function LookupLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [w, setW] = useState<World>(START);
  const [who, setWho] = useState<"a" | "b">("a");
  const [ask, setAsk] = useState("sound");
  const [did, setDid] = useState("");

  const chain: (keyof World)[] = [who, "Puppy", "Dog"];
  const hit = chain.findIndex((c) => ask in w[c]), seen = hit < 0 ? chain : chain.slice(0, hit + 1);
  const found = hit < 0 ? null : chain[hit];
  const label = (c: keyof World) => (c.length === 1 ? `${c}’s own bag` : `class ${c}`);
  const inner = ["sound"].map((k) => chain.find((c) => k in w[c])!)[0];
  const say = !found
    ? `Not in ${who}, not in Puppy, not in Dog. That’s an AttributeError.`
    : ask === "speak()"
      ? `speak is found in class ${found}. It needs self.sound, and that search starts again at ${who}. It ends in ${label(inner)}: ${w[inner].sound}.`
      : `Found in ${label(found)}: ${w[found][ask]}.${hit > 0 ? ` ${who} has no ${ask} of its own.` : ""}`;

  const box = (c: keyof World) => {
    const step = seen.indexOf(c), here = c === found;
    return (
      <div key={c} style={{ borderRadius: 12, padding: "9px 13px", background: here ? `color-mix(in srgb, ${accent} 16%, var(--surface))` : "var(--surface)", border: `2px solid ${step >= 0 ? accent : "var(--border)"}`, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13.5, fontWeight: 600, color: step >= 0 ? accent : "var(--muted)" }}>
          <span style={{ whiteSpace: "nowrap" }}>{c.length === 1 ? `object ${c}` : `class ${c}${c === "Puppy" ? "(Dog)" : ""}`}</span>
          <span style={{ fontWeight: 500 }}>{step < 0 ? "" : here ? "found here" : `${step + 1}: no`}</span>
        </div>
        {Object.entries(w[c]).map(([k, v]) => (
          <div key={k} style={{ font: "13.5px/1.7 ui-monospace, monospace", color: "var(--ink)", fontWeight: here && k === ask ? 700 : 400 }}>{k}: {v}</div>
        ))}
      </div>
    );
  };

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
        <div style={{ flex: "1 1 250px", minWidth: 0 }}><Snippet>{CODE}</Snippet></div>
        <div style={{ flex: "1.2 1 280px", minWidth: 0 }}>
          <div className="picks" style={{ marginBottom: 8, ["--ask" as string]: accent }}>
            {(["a", "b"] as const).map((x) => <button key={x} className={`pick${x === who ? " on" : ""}`} style={x === who ? undefined : { background: "var(--surface-2)" }} aria-pressed={x === who} onClick={() => setWho(x)}>{x}.</button>)}
            <span style={{ width: 6 }} />
            {ASK.map((x) => <button key={x} className={`pick${x === ask ? " on" : ""}`} style={x === ask ? undefined : { background: "var(--surface-2)" }} aria-pressed={x === ask} onClick={() => setAsk(x)}>{x}</button>)}
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>{box("a")}{box("b")}</div>
            {box("Puppy")}
            {box("Dog")}
          </div>
        </div>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", margin: "12px 0", minHeight: 46 }}><b style={{ fontFamily: "ui-monospace, monospace" }}>{who}.{ask}</b> · {say}{did && <span style={{ color: "var(--muted)" }}> ({did})</span>}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <span style={{ fontSize: 13.5, color: "var(--muted)" }}>run a line:</span>
        {WRITES.map((x) => (
          <button key={x.text} className="btn" style={{ fontFamily: "ui-monospace, monospace", fontWeight: 500 }} disabled={x.val === null && !("legs" in w.a)}
            onClick={() => { const bag = { ...w[x.box] }; if (x.val === null) delete bag[x.key]; else bag[x.key] = x.val; setW({ ...w, [x.box]: bag }); setDid(`after ${x.text}`); }}>{x.text}</button>
        ))}
        <button className="btn" onClick={() => { setW(START); setDid(""); }}>Restart</button>
      </div>
    </div>
  );
}
