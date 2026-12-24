"use client";

import { useState } from "react";
import Link from "next/link";
import { M } from "@/components/Math";
import fd from "@/data/inference/finder.json";

// The decision guide of statistical-inference/which-test. Two questions (three when two models are compared) lead to
// one of seventeen endings; each shows the test, its formula, the call, the answer it gives on the track's own data,
// and, measured on the world, how often it errs (or finds a real gap) beside the neighbour that is easy to reach for
// by mistake. The map draws every route and lights the current one; its endings are clickable.
//
// Measured numbers are not typed in: `python scripts/inference_cases.py checklist` recomputes the answers on "your" data and
// gathers the rates from the earlier labs' data files (or measures them) into finder.json.

type Two = [number, number];
const Y = fd.your as unknown as Record<string, number[] & number>;
const R = fd.rate as unknown as Record<string, Two>;

const LIME = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const BASE = "/learn/statistical-inference/";
const f1 = (v: number) => v.toFixed(1);
const f3 = (v: number) => v.toFixed(3);
const f4 = (v: number) => v.toFixed(4);
const big = (v: number) => v.toLocaleString("en-US");
const pts = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}`;
const num2 = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`;
const pv = (p: number) => (p < 0.0001 ? "p below 0.0001" : `p = ${p.toFixed(4)}`);

type Leaf = {
  id: string;
  on: string;          // the last answer, as the map prints it
  name: string;
  formula: string;
  call: string;
  yours: string;
  what: string;        // what the two bars measure
  kind: "err" | "find" | "cases";
  bars: [string, string];
  check: React.ReactNode;
  href: string;
  page: string;
};
type Mid = { t: string; leaves: Leaf[] };
type Top = { t: string; q2: string; mids: Mid[] };

const TREE: Top[] = [
  {
    t: "how good one score is", q2: "the score is", mids: [
      { t: "an accuracy or a rate", leaves: [{
        id: "wilson", on: "", name: "Wilson interval",
        formula: String.raw`\frac{\hat p + \frac{z^2}{2n} \pm z\sqrt{\frac{\hat p(1 - \hat p)}{n} + \frac{z^2}{4n^2}}}{1 + z^2/n}`,
        call: `proportion_confint(412, 500, method="wilson")`,
        yours: `The model on your 500 cases: 412 right, 0.824, interval ${f3(Y.wilson[0])} to ${f3(Y.wilson[1])}.`,
        what: "An error that happens 0.3% of the time, looked for in 100 cases: how often each 95% interval misses that rate",
        kind: "err", bars: ["Wilson", "p̂ ± 1.96 standard errors"],
        check: <>Each case must be a separate draw. Ten cases from each of fifty users are not 500 cases.</>,
        href: "accuracy-intervals", page: "An interval for an accuracy",
      }] },
      { t: "a mean of numbers", leaves: [{
        id: "tmean", on: "", name: "t-interval",
        formula: String.raw`\bar x \pm t_{n-1}\,\frac{s}{\sqrt n}`,
        call: `ttest_1samp(x, 0).confidence_interval()`,
        yours: `Your 500 log-losses: mean ${f4(Y.tmean[0])}, interval ${f4(Y.tmean[1])} to ${f4(Y.tmean[2])}.`,
        what: "Five fold scores of a logistic regression, 1,000 training sets: how often each 95% interval misses the model's accuracy",
        kind: "err", bars: ["t on 4 degrees of freedom", "1.96 in place of t"],
        check: <>The scores must vary for the reason you care about. Seeds scored on one shared test set say nothing about
          the luck of that test set.</>,
        href: "t-intervals", page: "Intervals when σ is unknown",
      }] },
      { t: "F1, AUC, a ratio", leaves: [{
        id: "boot", on: "", name: "Bootstrap, BCa",
        formula: String.raw`\hat\theta^* = \theta(\text{cases drawn again, with replacement})`,
        call: `bootstrap((y, p), auc, paired=True, method="BCa")`,
        yours: `The model's AUC on your 500 cases: ${f4(Y.boot[0])}, interval ${f4(Y.boot[1])} to ${f4(Y.boot[2])}.`,
        what: "The AUC on 30 cases: how often each 95% interval misses the world's AUC",
        kind: "err", bars: ["BCa", "plain percentiles"],
        check: <>Resample whole cases, label and prediction together, and whole groups if the cases come in groups.</>,
        href: "when-there-is-no-formula", page: "When there is no formula",
      }] },
    ],
  },
  {
    t: "if it meets a set target", q2: "the score is", mids: [
      { t: "an accuracy or a rate", leaves: [{
        id: "exact", on: "", name: "Exact binomial test",
        formula: String.raw`p = 2\,P(K \le k), \quad K \sim \text{Binomial}(n, p_0)`,
        call: `2 * binom.cdf(412, 500, 0.86)`,
        yours: `412 right of 500 against the claim “86% accurate”: ${pv(Y.exact)}.`,
        what: "A claim that is exactly true, tested on 500 cases: how often it is rejected",
        kind: "err", bars: ["both sides counted", "one side, picked after looking"],
        check: <>The claim and the side come first. A target chosen after seeing the score is not a target.</>,
        href: "the-logic-of-a-test", page: "The logic of a test",
      }] },
      { t: "a mean of numbers", leaves: [{
        id: "tone", on: "", name: "One-sample t-test",
        formula: String.raw`t = \frac{\bar x - \mu_0}{s/\sqrt n}`,
        call: `ttest_1samp(loss, 0.45, alternative="less")`,
        yours: `Your mean loss, ${f4(Y.tmean[0])}, against a target of 0.45: t = ${num2(Y.tone[0])}, ${pv(Y.tone[1])}.`,
        what: "A mean loss exactly on target: how often the test declares it below target at 0.05",
        kind: "err", bars: ["on 2,000 cases", "on 50 cases"],
        check: <>Lopsided numbers need more cases than symmetric ones, most of all for a one-sided claim.</>,
        href: "t-tests", page: "t-tests",
      }] },
    ],
  },
  {
    t: "which of two is better", q2: "I have", mids: [
      { t: "both on the same cases", leaves: [
        {
          id: "mcnemar", on: "right or wrong", name: "McNemar's test",
          formula: String.raw`c \sim \text{Binomial}(b + c, \tfrac12), \quad X^2 = \frac{(c - b)^2}{b + c}`,
          call: `binomtest(39, 20 + 39, 0.5)`,
          yours: `Model against challenger on your 500 cases: they disagree on ${Y.mcnemar[0] + Y.mcnemar[1]}, ${Y.mcnemar[0]} to ${Y.mcnemar[1]}, ${pv(Y.mcnemar[2])}.`,
          what: "The challenger's real lead of 1.36 points, 5,000 test cases: how often each test finds it",
          kind: "find", bars: ["McNemar", "two-proportion z, same cases"],
          check: <>It judges these two fitted models, not the two recipes. New training rows would give two other models.</>,
          href: "two-models-one-test-set", page: "Two models, one test set",
        },
        {
          id: "tpair", on: "a loss per case", name: "Paired t-test",
          formula: String.raw`t = \frac{\bar d}{s_d/\sqrt n}, \quad d_i = a_i - b_i`,
          call: `ttest_rel(loss_early, loss_model)`,
          yours: `The early model's log-loss minus the model's: mean ${f4(Y.tpair[0])}, t = ${num2(Y.tpair[1])}, ${pv(Y.tpair[2])}.`,
          what: "The early model's real gap of 0.027, 500 test cases: how often each test finds it",
          kind: "find", bars: ["paired t", "Welch, same cases"],
          check: <>Subtract first, then test the one column of differences.</>,
          href: "t-tests", page: "t-tests",
        },
        {
          id: "swap", on: "F1 or AUC", name: "Swap permutation",
          formula: String.raw`p = \frac{1 + \#\{|\text{swapped lead}| \ge |\text{lead}|\}}{1 + \text{swaps}}`,
          call: `permutation_test((a, b), f1_lead, permutation_type="samples")`,
          yours: `F1 on your 500 cases: ${f3(Y.swap[0])} against ${f3(Y.swap[1])}, ${pv(Y.swap[2])}.`,
          what: "The challenger's real F1 lead, 5,000 test cases: how often each rule finds it",
          kind: "find", bars: ["swap test", "their two intervals don't overlap"],
          check: <>Swap the two models&rsquo; answers inside a case, never across cases.</>,
          href: "when-there-is-no-formula", page: "When there is no formula",
        },
      ] },
      { t: "different cases each", leaves: [
        {
          id: "ztwo", on: "a rate", name: "Two-proportion z",
          formula: String.raw`z = \frac{\hat p_1 - \hat p_2}{\sqrt{\bar p(1 - \bar p)(1/n_1 + 1/n_2)}}`,
          call: `proportions_ztest([47, 41], [243, 257])`,
          yours: `The model's errors by true class: ${Y.ztwo[0]} of ${Y.ztwo[1]} against ${Y.ztwo[2]} of ${Y.ztwo[3]}, z = ${num2(Y.ztwo[4])}, ${pv(Y.ztwo[5])}.`,
          what: "Two identical arms, 2,000 cases each: how often a difference is declared",
          kind: "err", bars: ["looking once, at the end", "looking ten times, stopping at the first"],
          check: <>Fix the size in advance and look once.</>,
          href: "z-tests", page: "z-tests",
        },
        {
          id: "welch", on: "a mean", name: "Welch's t-test",
          formula: String.raw`t = \frac{\bar x_1 - \bar x_2}{\sqrt{s_1^2/n_1 + s_2^2/n_2}}`,
          call: `ttest_ind(a, b, equal_var=False)`,
          yours: `Mean log-loss on class 0 against class 1: ${f3(Y.welch[0])} and ${f3(Y.welch[1])}, t = ${num2(Y.welch[2])}, ${pv(Y.welch[3])}.`,
          what: "Equal means, 10 values with spread 3 against 40 with spread 1: how often a difference is declared",
          kind: "err", bars: ["Welch", "pooled t, scipy's default"],
          check: <>If the same cases sit in both columns, go back one step: the test is the paired one.</>,
          href: "t-tests", page: "t-tests",
        },
      ] },
      { t: "only training rows", leaves: [{
        id: "corr", on: "", name: "Corrected resampled t",
        formula: String.raw`t = \frac{\bar d}{s\sqrt{1/J + n_{\text{test}}/n_{\text{train}}}}`,
        call: `d.mean() / (d.std(ddof=1) * np.sqrt(1/100 + 1/9))`,
        yours: `The tree's recipe against the logistic one, ten repetitions of 10-fold: lead ${pts(Y.corr[0])} points, t = ${num2(Y.corr[1])}, ${pv(Y.corr[2])}.`,
        what: "Two recipes with no gap, ten repetitions of 10-fold: how often a difference is declared",
        kind: "err", bars: ["corrected t", "plain t on the 100 leads"],
        check: <>It judges recipes at the fold&rsquo;s training size, not the one model you will ship.</>,
        href: "comparing-across-folds", page: "Comparing across folds",
      }] },
    ],
  },
  {
    t: "if errors depend on a group", q2: "I want", mids: [
      { t: "one yes or no", leaves: [{
        id: "chi", on: "", name: "Chi-squared test",
        formula: String.raw`X^2 = \sum \frac{(O - E)^2}{E}, \quad (r - 1)(c - 1) \text{ df}`,
        call: `chi2_contingency(table, correction=False)`,
        yours: `Right and wrong across the fifths of feature 0: X² = ${f1(Y.chi[0])} on ${Y.chi[1]} degrees of freedom, ${pv(Y.chi[2])}.`,
        what: "Feature 0's real hump in the errors, 500 cases: how often the test finds it",
        kind: "find", bars: ["cut into fifths", "cut into halves"],
        check: <>Expected counts of about 5 or more, and cut points chosen before looking.</>,
        href: "chi-squared-tests", page: "Chi-squared tests",
      }] },
      { t: "which groups differ", leaves: [{
        id: "holm", on: "", name: "Holm's correction",
        formula: String.raw`p_{(i)} \le \frac{\alpha}{m - i + 1}, \text{ stop at the first failure}`,
        call: `multipletests(p, alpha=0.05, method="holm")`,
        yours: `Ten slices of feature 0, each against the rest: ${Y.holm0[0]} fall below 0.05, and Holm keeps ${Y.holm0[1]}.`,
        what: "Ten slices of a pure-noise feature, 500 cases: how often some slice is flagged",
        kind: "err", bars: ["Holm", "0.05 for each slice"],
        check: <>Count every slice you looked at, not only the ones you report.</>,
        href: "many-comparisons", page: "Many comparisons",
      }] },
    ],
  },
  {
    t: "what to say of many", q2: "I will report", mids: [
      { t: "only the best one", leaves: [{
        id: "pick", on: "", name: "An untouched test set",
        formula: String.raw`E[\hat\theta'_W \mid W] = \theta_W`,
        call: `winner.score(X_untouched, y_untouched)`,
        yours: `Best of twenty forests, seed ${Y.pick[0]}: ${f3(Y.pick[1] / 500)} on the cases that chose it, ${f3(Y.pick[2] / 500)} on 500 untouched ones.`,
        what: "Best of twenty forests against a shipped one just as good, 1,000 cases: how often a win is claimed",
        kind: "err", bars: ["choose on 500, test on the other 500", "choose and test on all 1,000"],
        check: <>Use it once. A second look at the same untouched set makes it a set you chose on.</>,
        href: "many-comparisons", page: "Many comparisons",
      }] },
      { t: "all of them", leaves: [{
        id: "bonf", on: "", name: "Bonferroni",
        formula: String.raw`\text{each at } \alpha/m, \quad \text{intervals at } 1 - \alpha/m`,
        call: `proportion_confint(k, 500, alpha=0.05/20, method="wilson")`,
        yours: `Twenty forests, each against the model on your test set: all ${Y.bonf[1]} pass 0.05/20, every one with ${pv(Y.bonf[0])}.`,
        what: "Twenty forests, a 500-case test set each: how often some interval of the twenty misses",
        kind: "err", bars: ["99.75% intervals", "95% intervals"],
        check: <>Say how many you ran, including the ones you dropped.</>,
        href: "many-comparisons", page: "Many comparisons",
      }] },
    ],
  },
  {
    t: "how many cases to label", q2: "so that I can", mids: [
      { t: "quote ± w on a score", leaves: [{
        id: "width", on: "", name: "Size for a width",
        formula: String.raw`n = \frac{z^2\,p(1 - p)}{w^2}`,
        call: `np.ceil(1.96**2 * 0.84 * 0.16 / 0.02**2)`,
        yours: `Your 500 cases give about ±${f1(100 * 1.96 * Math.sqrt((0.84 * 0.16) / 500))} points around an accuracy near 0.84.`,
        what: "Cases needed at an accuracy near 0.84",
        kind: "cases", bars: ["±2 points", "±1 point"],
        check: <>Half the width costs four times the cases.</>,
        href: "what-95-means", page: "What 95% means",
      }] },
      { t: "see a gap of δ", leaves: [{
        id: "power", on: "", name: "Size for power",
        formula: String.raw`n = \frac{\big(z_{0.975}\sqrt\psi + z_{0.8}\sqrt{\psi - \delta^2}\big)^2}{\delta^2}`,
        call: `((1.96*psi**.5 + 0.8416*(psi - d*d)**.5) / d)**2`,
        yours: `Your 500 cases find the challenger's real 1.36-point lead ${Math.round(100 * Y.power)}% of the time.`,
        what: "Test cases needed to find that lead 80% of the time",
        kind: "cases", bars: ["both models on the same cases", "separate cases for each"],
        check: <>Choose δ as the smallest gap worth having, not the gap you just saw.</>,
        href: "power-and-sample-size", page: "Power and sample size",
      }] },
    ],
  },
];

// ---- the map's geometry: one row per ending, a gap between the six opening questions ---------------------------
const ROW = 19, GAP = 9, TOP = 24;
const X0 = 8, X0E = 172, X1 = 194, X1E = 337, X2 = 360;
type Pos = { a: number; b: number; c: number; y: number };
const pos: Pos[] = [];
{
  let y = TOP;
  TREE.forEach((t, a) => {
    t.mids.forEach((m, b) => m.leaves.forEach((_, c) => { pos.push({ a, b, c, y }); y += ROW; }));
    y += GAP;
  });
}
const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
const yA = (a: number) => mean(pos.filter((p) => p.a === a).map((p) => p.y));
const yB = (a: number, b: number) => mean(pos.filter((p) => p.a === a && p.b === b).map((p) => p.y));
const HGT = pos[pos.length - 1].y + 14;
const curve = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}C${x1 + 11} ${y1} ${x2 - 11} ${y2} ${x2} ${y2}`;

const pctTxt = (v: number) => (v === 0 ? "0%" : v < 0.005 ? `${(v * 100).toFixed(1)}%` : `${Math.round(v * 100)}%`);

export default function TestFinderLab() {
  const [sel, setSel] = useState<{ a: number; b: number; c: number }>({ a: 2, b: 0, c: 0 });
  const top = TREE[sel.a], mid = top.mids[sel.b], leaf = mid.leaves[sel.c];
  const [v0, v1] = R[leaf.id];
  const max = leaf.kind === "cases" ? Math.max(v0, v1) : 1;
  const txt = (v: number) => (leaf.kind === "cases" ? big(v) : pctTxt(v));

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? LIME : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 8 };
  const lab: React.CSSProperties = { fontSize: 12.5, color: "var(--muted)" };
  const group: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 5 };
  const panel: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 12px", minWidth: 0 };
  const small: React.CSSProperties = { fontSize: 11.5, color: "var(--muted)", marginBottom: 3 };

  return (
    <div data-leaf={leaf.id} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>I want to know</span>
        <div role="group" aria-label="the question" style={group}>
          {TREE.map((t, a) => (
            <button key={t.t} onClick={() => setSel({ a, b: 0, c: 0 })} style={chip(a === sel.a)} aria-pressed={a === sel.a}>
              {t.t}
            </button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>{top.q2}</span>
        <div role="group" aria-label="what you have" style={group}>
          {top.mids.map((m, b) => (
            <button key={m.t} onClick={() => setSel({ a: sel.a, b, c: 0 })} style={chip(b === sel.b)} aria-pressed={b === sel.b}>{m.t}</button>
          ))}
        </div>
      </div>
      {mid.leaves.length > 1 && (
        <div style={row}>
          <span style={lab}>and the score is</span>
          <div role="group" aria-label="the kind of score" style={group}>
            {mid.leaves.map((l, c) => (
              <button key={l.id} onClick={() => setSel({ ...sel, c })} style={chip(c === sel.c)} aria-pressed={c === sel.c}>{l.on}</button>
            ))}
          </div>
        </div>
      )}

      <div style={{ ...panel, padding: "6px 8px", marginBottom: 10, overflowX: "auto" }}>
        <svg viewBox={`0 0 600 ${HGT}`} role="img" style={{ width: "100%", minWidth: 480, height: "auto", display: "block" }}
          aria-label={`the map of all seventeen endings, with the route to ${leaf.name} lit`}>
          {TREE.map((t, a) => t.mids.map((m, b) => {
            const on = a === sel.a && b === sel.b;
            return (
              <g key={`${a}-${b}`}>
                <path d={curve(X0E, yA(a), X1, yB(a, b))} fill="none" stroke={on ? LIME : "var(--border-strong)"} strokeWidth={on ? 2.2 : 1} />
                {m.leaves.map((l, c) => {
                  const lit = on && c === sel.c;
                  const y = pos.find((p) => p.a === a && p.b === b && p.c === c)!.y;
                  return <path key={l.id} d={curve(X1E, yB(a, b), X2, y)} fill="none" stroke={lit ? LIME : "var(--border-strong)"} strokeWidth={lit ? 2.2 : 1} />;
                })}
              </g>
            );
          }))}
          {TREE.map((t, a) => (
            <text key={t.t} x={X0} y={yA(a) + 4} fontSize={11.5} fill={a === sel.a ? "var(--ink)" : "var(--muted)"} fontWeight={a === sel.a ? 600 : 400}>
              {t.t}
            </text>
          ))}
          {TREE.map((t, a) => t.mids.map((m, b) => {
            const on = a === sel.a && b === sel.b;
            return (
              <text key={`${a}-${b}`} x={X1 + 5} y={yB(a, b) + 4} fontSize={11.5} fill={on ? "var(--ink)" : "var(--muted)"} fontWeight={on ? 600 : 400}>{m.t}</text>
            );
          }))}
          {pos.map((p) => {
            const l = TREE[p.a].mids[p.b].leaves[p.c];
            const on = l.id === leaf.id;
            return (
              <g key={l.id} onClick={() => setSel({ a: p.a, b: p.b, c: p.c })} style={{ cursor: "pointer" }}>
                <rect x={X2} y={p.y - ROW / 2} width={600 - X2} height={ROW} fill="transparent" />
                <circle cx={X2 + 4} cy={p.y} r={on ? 4 : 2.8} fill={on ? LIME : "var(--border-strong)"} />
                <text x={X2 + 14} y={p.y + 4} fontSize={11.5} fill={on ? "var(--ink)" : "var(--muted)"} fontWeight={on ? 600 : 400}>
                  {l.on ? `${l.on}: ` : ""}{l.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", gap: 10 }}>
        <div style={panel}>
          <div style={small}>the test</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "var(--ink)", marginBottom: 6 }}>{leaf.name}</div>
          <div style={{ overflowX: "auto", overflowY: "hidden", padding: "4px 0 8px", fontSize: 14.5, color: "var(--ink)" }}><M>{leaf.formula}</M></div>
          <div style={small}>in Python</div>
          <div style={{ ...mono, fontSize: 12, color: "var(--ink)", overflowWrap: "anywhere", lineHeight: 1.5, marginBottom: 8 }}>{leaf.call}</div>
          <div style={small}>on the track&rsquo;s data</div>
          <div data-yours style={{ fontSize: 13, color: "var(--ink)", lineHeight: 1.5 }}>{leaf.yours}</div>
        </div>
        <div style={panel}>
          <div style={{ fontSize: 12.5, color: "var(--ink)", lineHeight: 1.45, marginBottom: 10 }}>{leaf.what}</div>
          {[v0, v1].map((v, i) => (
            <div key={i} style={{ marginBottom: 9 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12, color: i ? "var(--muted)" : "var(--ink)", marginBottom: 3 }}>
                <span>{leaf.bars[i]}</span><span data-bar style={{ ...mono, color: "var(--ink)" }}>{txt(v)}</span>
              </div>
              <div style={{ position: "relative", height: 12, borderRadius: 3, border: "1px solid var(--border-strong)", overflow: "hidden" }}>
                <div style={{ width: `${(100 * v) / max}%`, height: "100%", background: i ? "var(--muted)" : LIME, opacity: i ? 0.55 : 0.9 }} />
                {leaf.kind === "err" && <div style={{ position: "absolute", left: "5%", top: 0, bottom: 0, width: 1.5, background: "var(--ink)" }} />}
              </div>
            </div>
          ))}
          <div style={{ fontSize: 11.5, color: "var(--faint)", marginBottom: 8 }}>
            {leaf.kind === "err" ? "upright line: the 5% that was promised" : leaf.kind === "find" ? "longer is better" : "shorter is cheaper"}
          </div>
          <div style={small}>check first</div>
          <div style={{ fontSize: 13, color: "var(--ink)", lineHeight: 1.5, marginBottom: 8 }}>{leaf.check}</div>
          <Link href={`${BASE}${leaf.href}`} style={{ fontSize: 13, color: "var(--brand)", textDecoration: "none" }}>{leaf.page} →</Link>
        </div>
      </div>
    </div>
  );
}
