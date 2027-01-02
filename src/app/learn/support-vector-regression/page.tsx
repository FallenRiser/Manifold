import Link from "next/link";
import { SVRTubeLab } from "@/components/labs/SVRTubeLab";
import { ModelAnatomy } from "@/components/ModelAnatomy";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

export const metadata = {
  title: "Support vector regression — Manifold",
  description:
    "Support vector regression fits a tube, not a line. Errors inside the tube are free; only points outside — the support vectors — shape the model. The result is a sparse, robust, kernelised regressor.",
};

export default function SVRHubPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>Regression with a tube</>}
        intro={<>
          Most regressors chase every last residual. Support vector regression does the opposite: it draws a
        <em> tube</em> of tolerance around the fit and declares every error inside it a non-issue. Only the
        points that break out of the tube get a say — and that one idea buys sparsity and robustness.
        </>}
      />

      <div className="lesson">
        <ModelAnatomy
          form={<>A kernel expansion on the support vectors: <code>ŷ = Σ (αᵢ − αᵢ*) k(x, xᵢ) + b</code></>}
          loss={<>ε-insensitive: zero inside a tube of width ε, linear outside</>}
          optimiser={<>A quadratic program (the dual) — most coefficients come out exactly zero</>}
        />

        <h2>The idea: forgive small errors</h2>
        <p>
          Kernel ridge (the <Link href="/learn/kernel-ridge-regression" style={inlineLink}>previous track</Link>)
          uses squared error, so every point pulls on the fit and every point is kept. Support vector regression
          swaps that for an <strong>ε-insensitive loss</strong>: predictions within ε of the truth cost
          nothing at all. Picture a tube of half-width ε around the fit — inside it, you&rsquo;re &ldquo;close
          enough.&rdquo;
        </p>

        <LabFrame
          accent="var(--c-regression)"
          tryThis={<>With the narrowest tube, compare the two slopes. The twenty tidy points alone would give 0.40. Then widen the tube all the way. Who’s steering the line now?</>}
          insight={<>With a narrow tube the SVR line has a slope of 0.39 and least squares 0.32: the two outliers can’t pull as hard. Widen it to 0.30 and every tidy point is inside, where it has no say. Only the outliers are left, and they tip the line to −0.17. ε should match the noise. Wider isn’t safer.</>}
        >
          <SVRTubeLab />
        </LabFrame>

        <p>
          As the tube widens, points slip inside and stop mattering. The only points that shape the model are the ones <em>on or outside</em> the tube — the{" "}
          <strong>support vectors</strong>. Everything else could move freely without changing the fit. That&rsquo;s
          why the trained model is <strong>sparse</strong>: it stores only the support vectors, not the whole
          dataset.
        </p>

        <h2>Why this is worth a whole track</h2>
        <p>
          Three properties fall out of the tube, and together they define SVR&rsquo;s niche:
        </p>
        <ul style={ul}>
          <li><strong>Sparsity</strong> — only support vectors are kept, so the model is compact and fast to evaluate (unlike dense kernel ridge).</li>
          <li><strong>Robustness</strong> — points far outside the tube contribute a <em>bounded</em>, linear penalty, so a few outliers can&rsquo;t dominate the way they do under squared error.</li>
          <li><strong>Kernelisation</strong> — like kernel ridge, SVR is written in inner products, so the kernel trick makes it nonlinear for free.</li>
        </ul>

        <h2>The arc of this track</h2>
        <ol style={ol}>
          <li><strong>The ε-insensitive idea</strong> — the loss, the tube, support vectors, and the soft-margin C that handles points outside.</li>
          <li><strong>The mechanics</strong> — the primal, the dual and its kernel trick, how the QP is actually solved (SMO), what a kernel says beyond the data, the three hyperparameters, the ν-SVR variant, and a page of problems by hand.</li>
          <li><strong>In practice</strong> — what a big table costs, when to reach for SVR, and how large a miss should be free, on California&rsquo;s house prices.</li>
          <li><strong>In the wild</strong> — two real runs that isolate SVR&rsquo;s two strengths: the kernel on a chaotic forecast, and the loss against outliers.</li>
        </ol>

        <Callout color="var(--c-regression)" title={<>Prerequisites</>}>
          This is the companion to <Link href="/learn/kernel-ridge-regression" style={inlineLink}>kernel ridge
            regression</Link> — same kernel machinery, different loss — so read that first if you haven&rsquo;t. It
            also shares its soul with <Link href="/learn/logistic-regression" style={inlineLink}>margin-based
            classification</Link>: SVR is the regression sibling of the support vector machine.
        </Callout>

        <PrevNext
          prev={{ href: "/learn/kernel-ridge-regression", label: "Kernel ridge regression" }}
          next={{ href: "/learn/support-vector-regression/the-epsilon-insensitive-loss", label: "The ε-insensitive loss" }}
        />
      </div>
    </article>
  );
}

const ol: React.CSSProperties = { margin: "0 0 10px", paddingLeft: "1.3em", fontSize: 15, color: "var(--muted)", lineHeight: 1.85 };
const ul: React.CSSProperties = { margin: "0 0 10px", paddingLeft: "1.3em", fontSize: 15, color: "var(--muted)", lineHeight: 1.8 };
const inlineLink: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
