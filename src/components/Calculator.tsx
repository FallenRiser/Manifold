"use client";

import { useRef, useState } from "react";
import { calculate, pretty } from "@/lib/calc";

// The on-screen calculator of a timed paper. Buttons write into a line you can also type in.

const KEYS: [string, string?, string?][] = [
  // what the key says, what it writes (the same if left out), its name for screen readers
  ["sin", "sin("], ["cos", "cos("], ["tan", "tan("], ["ln", "ln("], ["log", "log(", "logarithm to base ten"],
  ["√", "√(", "square root"], ["xʸ", "^", "to the power"], ["n!", "!", "factorial"], ["π", undefined, "pi"], ["e"],
  ["7"], ["8"], ["9"], ["("], [")"],
  ["4"], ["5"], ["6"], ["×", undefined, "times"], ["÷", undefined, "divided by"],
  ["1"], ["2"], ["3"], ["+", undefined, "plus"], ["−", undefined, "minus"],
  ["0"], ["."], ["%", undefined, "percent"], ["⌫", "back", "delete the last key"], ["=", "done", "equals"],
];

export function Calculator({ onClose }: { onClose: () => void }) {
  const [line, setLine] = useState("");
  const [degrees, setDegrees] = useState(false);
  const [last, setLast] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const value = line.trim() ? calculate(line, degrees) : undefined;

  function press(says: string, writes = says) {
    if (writes === "back") setLine((l) => l.replace(/(?:sin|cos|tan|ln|log|√)\($|.$/u, ""));
    else if (writes === "done") finish();
    else setLine((l) => l + writes);
  }
  function finish() {
    if (value === undefined) return;
    setLast(value);
    setLine(pretty(value));
  }

  return (
    <div className="calc" role="group" aria-label="Calculator">
      <div className="calc-top">
        <button type="button" className="calc-mode" onClick={() => setDegrees(!degrees)} aria-label={`Angles are in ${degrees ? "degrees" : "radians"}. Switch`}>
          {degrees ? "degrees" : "radians"}
        </button>
        <button type="button" className="calc-mode" onClick={() => { setLine(""); field.current?.focus(); }}>Clear</button>
        <button type="button" className="calc-mode" disabled={!last} onClick={() => setLine((l) => l + pretty(last))}>Last result</button>
        <button type="button" className="calc-mode calc-close" onClick={onClose} aria-label="Close the calculator">✕</button>
      </div>
      <input
        ref={field}
        className="calc-line"
        aria-label="Calculation"
        autoComplete="off"
        spellCheck={false}
        placeholder="type or press"
        value={line}
        onChange={(e) => setLine(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); finish(); } }}
      />
      <output className="calc-value">{value !== undefined ? `= ${pretty(value)}` : line.trim() ? "…" : " "}</output>
      <div className="calc-keys">
        {KEYS.map(([says, writes, name]) => (
          <button key={says} type="button" aria-label={name} className={/^[\d.]$/.test(says) ? "num" : says === "=" ? "go" : ""} onClick={() => press(says, writes)}>
            {says}
          </button>
        ))}
      </div>
    </div>
  );
}
