import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "What the forger is really minimising — Manifold",
  description:
    "Put the best detective into the formula of the game, and out comes the Jensen-Shannon divergence between real and forged. What that is, why its lowest value is minus log 4, and how it differs from KL when a forger leaves something out.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeJs = `import numpy as np

def kl(p, q):
    k = p > 0
    return (p[k] * np.log(p[k] / q[k])).sum()
def js(p, q):
    m = (p + q) / 2
    return (kl(p, m) + kl(q, m)) / 2

real = np.array([0.25, 0.25, 0.25, 0.25])                    # four kinds of pictures, all equally frequent
for name, q in [("the same", [0.25, 0.25, 0.25, 0.25]), ("one kind missing", [1/3, 1/3, 1/3, 1e-9]),
                ("only one kind", [1.0, 1e-9, 1e-9, 1e-9]), ("something else entirely", None)]:
    if q is None:
        p, q = np.r_[real, 0, 0], np.r_[0, 0, 0, 0, 0.5, 0.5]
        print(f"{name:24} JS {js(p, q):.3f}   (log 2 = {np.log(2):.3f})   KL is infinite in both directions")
        continue
    q = np.array(q) / np.sum(q)
    print(f"{name:24} JS {js(real, q):.3f}   KL(real || forged) {kl(real, q):6.2f}   KL(forged || real) {kl(q, real):.2f}")`;
const outJs = `the same                 JS 0.000   KL(real || forged)   0.00   KL(forged || real) 0.00
one kind missing         JS 0.096   KL(real || forged)   4.62   KL(forged || real) 0.29
only one kind            JS 0.380   KL(real || forged)  14.16   KL(forged || real) 1.39
something else entirely  JS 0.693   (log 2 = 0.693)   KL is infinite in both directions`;

export default function WhatTheForgerMinimisesPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>What the forger is really minimising</>}
        intro={<>It thinks that it&rsquo;s fooling a detective. In truth, it&rsquo;s bringing two distributions closer together, and nobody has told it.</>}
      />

      <div className="lesson">
        <h2>Put the best detective in</h2>
        <p>
          Assume that before each step of the forger, the detective is as good as it can be. You know what it says then: <M>{String.raw`D^* = \frac{p}{p + q}`}</M>. Put that into the formula of the game, and see what&rsquo;s left for the forger:
        </p>
        <MathBlock>{String.raw`V(G) = \mathbb E_p\!\left[\log\frac{p}{p+q}\right] + \mathbb E_q\!\left[\log\frac{q}{p+q}\right] = 2\,\mathrm{JS}(p\,\|\,q) - \log 4`}</MathBlock>
        <p>
          JS is the <strong>Jensen&ndash;Shannon divergence</strong>, a cousin of the <Link href="/learn/math-foundations/kl-divergence" style={link}>KL divergence</Link>. It measures how far two distributions are apart. So the forger, who only wants to fool the detective, brings its distribution q closer to the real p. And it&rsquo;s done exactly when both are the same.
        </p>

        <Proof color={VIOLET} title="from the game to Jensen–Shannon">
          <p>Call the mean of the two distributions <M>{String.raw`m = \tfrac12(p + q)`}</M>. Then <M>{String.raw`p + q = 2m`}</M>, and the 2 can be taken out of each logarithm:</p>
          <MathBlock>{String.raw`\mathbb E_p\!\left[\log\frac{p}{2m}\right] + \mathbb E_q\!\left[\log\frac{q}{2m}\right] = -2\log 2 + \underbrace{\mathbb E_p\!\left[\log\frac pm\right]}_{\mathrm{KL}(p\|m)} + \underbrace{\mathbb E_q\!\left[\log\frac qm\right]}_{\mathrm{KL}(q\|m)}`}</MathBlock>
          <p>The definition is <M>{String.raw`\mathrm{JS} = \tfrac12\mathrm{KL}(p\|m) + \tfrac12\mathrm{KL}(q\|m)`}</M>. So the two KL terms are 2 JS, and <M>{String.raw`-2\log 2 = -\log 4`}</M>. Since KL is never negative, V is smallest when both are 0, so for p = q.</p>
        </Proof>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Real pictures come in four kinds. One forger leaves out one kind. Another one makes only a single kind, but perfectly. How much worse is the second one, by Jensen&ndash;Shannon?</>}
          options={["About the same, both leave something out", "About four times as bad", "Infinitely bad"]}
          nudge="Locked in. The output of the cell has both numbers."
        />

        <CodeBlock setup={""} fromScratch={codeJs} />
        <CodeOutput>{outJs}</CodeOutput>

        <h2>Three ways of measuring, three characters</h2>
        <Facts
          head={["Measure", "A kind is missing", "A made-up kind that doesn’t exist", "Who minimises it"]}
          rows={[
            ["KL(real ‖ forged)", "terribly expensive", "costs little", "everything trained by likelihood: VAEs (nearly), language models"],
            ["KL(forged ‖ real)", "costs little", "terribly expensive", "forgers that would rather play it safe"],
            ["Jensen–Shannon", "costs something", "costs something", "the game, in theory"],
          ]}
        />
        <p>
          Whoever is trained by likelihood would rather cover too much. So VAEs make some in-between things that don&rsquo;t exist. A forger in practice would rather leave something out than be caught. So GANs make sharp pictures and <Link href={`${R}/one-trick`} style={link}>forget some kinds</Link>.
        </p>

        <h2>In theory</h2>
        <p>All this holds under three conditions: the detective is always perfect, both can represent any function, and there are infinitely many examples. In practice, none of them is true. And there&rsquo;s a catch that you can already see in the last line of the output. If the two have <em>nothing</em> in common, JS is log 2, whether they lie close together or miles apart. Then it can&rsquo;t say in which direction things would get better. That&rsquo;s what the next chapter is about.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>The value of the game is &minus;1.386 at the end of the training. What does that mean, if you can trust the detective?</>,
            options: ["The forger has lost", "Real and forged can’t be told apart, because −1.386 is −log 4", "The detective is perfect"],
            answer: 1,
            explain: <>&minus;log 4 is the lowest value, and it&rsquo;s reached only for p = q. But &ldquo;if you can trust the detective&rdquo; is a big if: a lazy one that says one half to everything gives the same number.</>,
          }]}
        />

        <Backlinks items={[{ label: "KL divergence", href: "/learn/math-foundations/kl-divergence" }, { label: "The best possible detective", href: `${R}/the-best-detective` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/the-best-detective", label: "The best possible detective" }} next={{ href: "/learn/gans/by-hand", label: "The game by hand" }} />
    </article>
  );
}
