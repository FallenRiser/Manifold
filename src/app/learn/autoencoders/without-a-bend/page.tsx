import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Without a bend, it's PCA — Manifold",
  description:
    "An autoencoder without activation functions finds the same plane as principal component analysis: the same error to four digits, the same directions up to a turn. Why that must be so, what's different, and what it tells you about the bends.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.linear as unknown as Record<string, { pca: number; network: number; "largest angle, degrees": number }>;
const codeSame = `rng = np.random.default_rng(0)
x = train_x.reshape(-1, 64) - train_x.reshape(-1, 64).mean(0)
k = 4

U, S, Vt = np.linalg.svd(x, full_matrices=False)               # PCA: the k best directions
V = Vt[:k].T
print(f"PCA:     mistake {((x @ V @ V.T - x) ** 2).mean():.5f}")

E, D = rng.normal(size=(64, k)) * 0.1, rng.normal(size=(k, 64)) * 0.1      # encoder and decoder, no bends
for step in range(3000):
    z = x @ E
    wrong = z @ D - x
    D -= 0.3 * (z.T @ wrong) / len(x)
    E -= 0.3 * (x.T @ (wrong @ D.T)) / len(x)
print(f"network: mistake {((x @ E @ D - x) ** 2).mean():.5f}")

Q, _ = np.linalg.qr(D.T)                                        # the directions the network can draw with
print("angles between the two planes:", np.degrees(np.arccos(np.clip(np.linalg.svd(Q.T @ V)[1], -1, 1))).round(1))
print("are the axes the same?", bool(np.allclose(np.abs(Q.T @ V), np.eye(k), atol=0.05)))`;
const outSame = `PCA:     mistake 0.03741
network: mistake 0.03741
angles between the two planes: [0. 0. 0. 0.]
are the axes the same? False`;

export default function WithoutABendPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Core idea"]}
        title={<>Without a bend, it&rsquo;s PCA</>}
        intro={<>Take the bends out of an autoencoder, and an old acquaintance looks at you. From the year 1901.</>}
      />

      <div className="lesson">
        <h2>What can a network without bends do?</h2>
        <p>
          Leave out all activation functions. Then the encoder is one table E, however many layers it has, and the decoder is one table D. The code is <M>{String.raw`z = xE`}</M>, and the picture that comes out is <M>{String.raw`zD`}</M>. So all it can draw are mixtures of k fixed patterns, the rows of D. These mixtures form a flat <Link href="/learn/math-foundations/four-subspaces" style={link}>subspace</Link> with k dimensions.
        </p>
        <p>
          Which flat subspace has the smallest squared error? You know that question. Its answer is <Link href="/learn/pca" style={link}>principal component analysis</Link>.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>An autoencoder without bends, trained by gradient descent, and PCA, worked out exactly. Who has the smaller error on new digits?</>}
          options={["The network, it has learned", "PCA, by far", "They’re the same, to several digits"]}
          nudge="Locked in. The table has both."
        />

        <Facts
          head={["Numbers in the middle", "PCA, mistake", "Network without bends", "Largest angle between the two"]}
          nums={[0, 1, 2, 3]}
          rows={Object.keys(L).map((k) => [k, L[k].pca.toFixed(4), L[k].network.toFixed(4), `${L[k]["largest angle, degrees"].toFixed(1)}°`])}
        />
        <p>
          The same error, and practically the same plane. Gradient descent, starting from random numbers, has found by itself what PCA works out with a formula. So an autoencoder isn&rsquo;t something mysterious. It&rsquo;s <strong>PCA with bends</strong>.
        </p>

        <Proof color={VIOLET} title="why it has to be PCA">
          <p>For a fixed decoder D with rows that span a subspace, the best code for x is the one whose picture lies closest to x. That&rsquo;s the <Link href="/learn/math-foundations/projections" style={link}>projection</Link> of x onto the subspace. So with the best encoder, the loss depends only on the subspace:</p>
          <MathBlock>{String.raw`L = \sum_i \|x_i - Px_i\|^2 = \sum_i \|x_i\|^2 - \sum_i \|Px_i\|^2`}</MathBlock>
          <p>P is the projection. The first sum is fixed. So minimising L means making the second one as large as possible, and that&rsquo;s the variance <em>inside</em> the subspace (the pictures have mean 0). The subspace with the most variance is spanned by the first k eigenvectors of the covariance. That&rsquo;s the definition of PCA.</p>
          <p>And the training can&rsquo;t get stuck on the way: all other points where the slope is 0 are saddle points, not valleys. That was proven in 1989.</p>
        </Proof>

        <h2>The same plane, other axes</h2>
        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeSame} />
        <CodeOutput>{outSame}</CodeOutput>
        <p>
          The last line is a small difference that matters. PCA puts its axes in order: the first one along the greatest spread, the second at right angles to it, and so on. The network only needs the <em>plane</em>. Any axes in it are as good as any others, slanted ones too. So don&rsquo;t read a meaning into &ldquo;the first number of the code&rdquo;. After another training, it means something else.
        </p>

        <h2>When should you simply take PCA?</h2>
        <ul>
          <li>It&rsquo;s worked out in a second, without a step size and without luck.</li>
          <li>It&rsquo;s the same every time, and the axes have an order.</li>
          <li>It&rsquo;s the <strong>rival</strong> that every autoencoder has to beat first. On the <Link href={`${R}/beyond-pca`} style={link}>next page</Link>, it has to.</li>
        </ul>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You stack five layers in the encoder and five in the decoder, but forget all activation functions. What have you built?</>,
            options: ["A deep autoencoder", "PCA, with a lot of effort", "Something that can’t be trained"],
            answer: 1,
            explain: <>Five tables multiplied by each other are one table. The narrowest part decides the rank, and the best it can do is PCA.</>,
          }]}
        />

        <Backlinks items={[{ label: "PCA as a linear autoencoder", href: "/learn/pca/linear-autoencoder" }, { label: "Why a bend is needed", href: "/learn/perceptron-to-mlp/why-non-linearity" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders", label: "Squeeze it, then rebuild it" }} next={{ href: "/learn/autoencoders/beyond-pca", label: "Beyond PCA, measured" }} />
    </article>
  );
}
