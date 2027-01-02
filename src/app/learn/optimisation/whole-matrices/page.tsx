import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Whole matrices at once — Manifold",
  description:
    "Adam treats a weight matrix like a bag of numbers. Shampoo and Muon treat it as a matrix: they find its strong and weak directions and give all of them a voice. What that means, how it's computed, and what it brought on two small networks.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const S = facts.spectrum;
const D = facts.fair.deep as unknown as Record<string, { acc: number; loss: number }>;
const W = facts.fair.shallow as unknown as Record<string, { acc: number; loss: number }>;
const codeEven = `rng = np.random.default_rng(0)

# A slope for a 6 by 6 matrix of weights: one strong direction and several weak ones.
U, _ = np.linalg.qr(rng.normal(size=(6, 6)))
V, _ = np.linalg.qr(rng.normal(size=(6, 6)))
G = U @ np.diag([10, 1, 0.8, 0.5, 0.3, 0.2]) @ V.T

def even_out(G, rounds=20):
    """Push all stretching factors of a matrix towards 1, by multiplication alone."""
    X = G / np.linalg.norm(G)
    for _ in range(rounds):
        X = 1.5 * X - 0.5 * X @ X.T @ X
    return X

show = lambda M: np.linalg.svd(M, compute_uv=False).round(2)
print("the slope stretches by:  ", show(G))
print("its signs (like Adam) by:", show(np.sign(G)))
print("evened out, by:          ", show(even_out(G)))`;
const outEven = `the slope stretches by:   [10.   1.   0.8  0.5  0.3  0.2]
its signs (like Adam) by: [5.32 2.51 1.2  0.   0.   0.  ]
evened out, by:           [1. 1. 1. 1. 1. 1.]`;

export default function MatricesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Theory"]}
        title={<>Whole matrices at once</>}
        intro={<>Adam looks at every weight on its own. But weights don&rsquo;t live alone. They sit in matrices, and a matrix has directions that no single entry can see.</>}
      />

      <div className="lesson">
        <h2>A matrix has loud and quiet directions</h2>
        <p>
          The slope of a layer&rsquo;s weights is a matrix, as large as the weights themselves. The <Link href="/learn/math-foundations/svd" style={link}>singular value decomposition</Link> takes it apart into directions, each with a strength. In a network, these strengths are usually very uneven.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>I took the slope of a 64 by 64 weight matrix in a network for digits. How much of it lies in the strongest 3 of its 64 directions?</>}
          options={["About 5%, that’s 3 of 64", "About half", "About 90%"]}
          nudge="Locked in. The table has the measurement."
        />

        <Facts
          head={["Share in the strongest…", "1 direction", "3 directions", "10 directions"]} nums={[1, 2, 3]}
          rows={[["the slope itself", ...S.gradient.map((v) => share(v))], ["its signs, as Adam would nearly use them", ...S.signs.map((v) => share(v))], ["perfectly even", ...S.even.map((v) => share(v))]]}
        />
        <p>
          So a plain step changes the matrix almost only in three directions. The other sixty-one hardly learn anything. Adam makes it better, because it lifts small entries, but the strongest direction still has a third of everything. That&rsquo;s the <Link href={`${R}/narrow-valleys`} style={link}>narrow valley</Link> again, only turned so that it doesn&rsquo;t run along single weights. Scaling each
          weight on its own can&rsquo;t straighten it.
        </p>

        <h2>Give every direction the same voice</h2>
        <p>
          <strong>Muon</strong> takes the direction of the slope matrix and sets <em>all</em> its strengths to 1. What&rsquo;s left is a matrix that turns but doesn&rsquo;t stretch. You could do that with a decomposition, but it&rsquo;s slow. There&rsquo;s a trick with plain multiplications. Divide the matrix by its size, and repeat a few times:
        </p>
        <MathBlock>{r`X \leftarrow \tfrac32\,X - \tfrac12\,X X^{\mathsf T} X`}</MathBlock>
        <p>
          On a strength <M>{r`\sigma`}</M> this acts like <M>{r`\tfrac32\sigma - \tfrac12\sigma^3`}</M>. Put in 1, and 1 comes out. Put in anything between 0 and 1, and it gets larger. So all strengths creep up to 1, and the directions stay as they are.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeEven} />
        <CodeOutput>{outEven}</CodeOutput>
        <p>
          The slope was fifty times as strong in one direction as in another. Taking the signs of the entries doesn&rsquo;t cure that. Evening out the whole matrix does.
        </p>
        <p>
          <strong>Shampoo</strong> is older and does something related. It remembers the recent slopes of a matrix, once by rows and once by columns, and divides by the roots of these two smaller matrices. It costs more computing time, and it won a large public comparison of optimisers in 2024.
        </p>

        <h2>What it brought here</h2>
        <p>
          On the network with one hidden layer, Muon read {share(W.muon.acc, 1)} of the new digits, Adam {share(W.adam.acc, 1)}. On the one with eight narrow layers, it was {share(D.muon.acc, 1)} against {share(D.adam.acc, 1)}. So they&rsquo;re level, within the spread of the five starts. People who train large language models report clear savings in time with it, and since 2024 several well-known models have been trained that way.
        </p>

        <Callout color={AMBER} title="What to take from this">
          <p style={{ marginBottom: 0 }}>
            &ldquo;A step size for each weight&rdquo; sounds like the finest thing you could do. It isn&rsquo;t. The weights are only the axes of the picture, and the valley may lie across them. Methods for whole matrices are the current answer to that, and the subject is still moving. For your own project, AdamW stays the place to start.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Singular values", href: "/learn/math-foundations/svd" }, { label: "Orthogonal matrices", href: "/learn/math-foundations/orthogonal-matrices" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/large-batches", label: "Very large batches" }} next={{ href: "/learn/optimisation/using-curvature", label: "Using the curvature" }} />
    </article>
  );
}
