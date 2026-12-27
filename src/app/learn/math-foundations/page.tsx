import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";

export const metadata = {
  title: "Math foundations — Manifold",
  description:
    "The Tier-0 track underneath everything else: linear algebra, calculus and optimisation, probability, concentration inequalities and information theory, each built from scratch. Read it front to back, or dip in when another track sends you here.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

const STRANDS: { name: string; href: string; blurb: string; topics: string }[] = [
  { name: "Linear algebra", href: "/learn/math-foundations/vectors", blurb: "The language of data: vectors, matrices as transformations, eigenvectors and the SVD.", topics: "vectors · basis · norms · dot product · matrices · elimination · rank · LU · determinants · eigenvalues · rotations · projections · quadratic forms · SVD" },
  { name: "Calculus & optimisation", href: "/learn/math-foundations/functions-and-growth", blurb: "How models learn: limits, derivatives, maxima, integrals, gradients, and the descent that trains everything.", topics: "functions · limits · derivatives · chain rule · continuity · Taylor · maxima · integrals · gradients · convexity · gradient descent · Lagrange · duality · subgradients" },
  { name: "Probability", href: "/learn/math-foundations/counting", blurb: "Reasoning under uncertainty, from counting outcomes to Bayes, distributions and the CLT.", topics: "counting · events · Bayes · mass functions · expectation · binomial · Poisson · densities · exponential · joint tables · covariance · Gaussian · MGFs · LLN & CLT" },
  { name: "Concentration inequalities", href: "/learn/math-foundations/markov-chebyshev", blurb: "Why averages are trustworthy: the bounds behind generalisation and learning theory.", topics: "Markov · Chebyshev · Hoeffding · Chernoff · Azuma · McDiarmid" },
  { name: "Information theory", href: "/learn/math-foundations/entropy", blurb: "Measuring information: entropy, KL divergence, and the losses they define.", topics: "entropy · cross-entropy · KL · mutual information · Bregman" },
];

export default function MathFoundationsHub() {
  return (
    <article>
      <LessonHeader
        chips={["Math foundations", "Core idea"]}
        title={<>The math under the machine</>}
        intro={<>Every algorithm on this site rests on a small set of mathematical ideas: a vector here, a slope there,
          a probability. This track builds all of them from the ground up.</>}
      />

      <div className="lesson">
        <Callout color={LIME} title={<>How to use this track</>}>
          You don&rsquo;t have to read it front to back. Other tracks link to these pages where they need them, so you can
          come here, get the idea, and go back. If you&rsquo;re starting from scratch, take a whole strand in order. And if
          it&rsquo;s been a while since school, begin with{" "}
          <Link href="/learn/math-foundations/symbols-and-school-maths" style={link}>symbols and school maths</Link>.
        </Callout>

        <h2>The five strands</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14, margin: "1.2rem 0" }}>
          {STRANDS.map((s) => (
            <Link key={s.name} href={s.href} className="gcard" style={{ ["--accent" as string]: LIME, display: "block", textDecoration: "none", padding: "14px 16px" }}>
              <div className="font-display" style={{ fontSize: 16, fontWeight: 500, color: LIME, marginBottom: 4 }}>{s.name}</div>
              <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.55, margin: "0 0 8px" }}>{s.blurb}</p>
              <div style={{ fontSize: 11, color: "var(--faint)", lineHeight: 1.5 }}>{s.topics}</div>
            </Link>
          ))}
        </div>

        <h2>What a page looks like</h2>
        <p>
          Most pages have the same parts, in the same order. <strong>Guess first</strong>, then try the idea in a <strong>lab</strong>. The text says what you just saw, and why. Then come{" "}
          <strong>four worked examples</strong>. Try each one before you open the solution, because thirty seconds of your own change what you get from it. After that, <strong>the problems</strong>:
        </p>
        <ul>
          <li><strong>Apply:</strong> one idea, used directly. If these are slow, read the page again instead of pushing on.</li>
          <li><strong>Combine:</strong> two ideas at once, or one of them in disguise.</li>
          <li><strong>Outsmart:</strong> the long way works, and it&rsquo;s a trap. Look for the one thing that makes it short. There are hints, so take the first one early.</li>
        </ul>
        <p>
          What you get wrong waits for you under <Link href="/practice" style={link}>Come back</Link>. A few pages, mostly in the last two strands, are only short introductions. They have no problems yet.
        </p>

        <PrevNext
          prev={{ href: "/map", label: "The map" }}
          next={{ href: "/learn/math-foundations/symbols-and-school-maths", label: "Symbols and school maths" }}
        />
      </div>
    </article>
  );
}
