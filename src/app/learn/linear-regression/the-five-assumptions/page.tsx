import Link from "next/link";
import { AssumptionsDiagnosticLab } from "@/components/labs/AssumptionsDiagnosticLab";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

export const metadata = {
  title: "The five assumptions — Manifold",
  description:
    "Linear regression only works as advertised when five conditions hold. Here's what they are, why they matter, and what goes wrong when they don't.",
};

export default function TheFiveAssumptionsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>The five assumptions</>}
        intro={<>
          The math of linear regression doesn't care about your data. But the
        <em> guarantees</em> — unbiased coefficients, valid p-values, reliable
        predictions — only hold when five conditions are met.
        </>}
      />

      <div className="lesson">
        <p>
          The normal equation finds a line. It always will, no matter what you
          feed it. But whether that line <em>means anything</em> depends on the
          data satisfying a set of assumptions. Break them, and your standard
          errors are wrong, your confidence intervals are lies, and your
          predictions may be systematically off. This chapter visits each one.
        </p>

        <h2>The five, at a glance</h2>
        <div style={fiveGrid}>
          <AssumCard n={1} title="Linearity" color="var(--c-regression)"
            body="The relationship between each feature and the outcome is linear (in the parameters)."
            href="/learn/linear-regression/linearity" />
          <AssumCard n={2} title="Independence" color="var(--brand)"
            body="Each observation's error is independent of every other — no autocorrelation."
            href="/learn/linear-regression/independence-of-errors" />
          <AssumCard n={3} title="Homoscedasticity" color="var(--good)"
            body="The variance of the errors is constant across all fitted values — no fanning out."
            href="/learn/linear-regression/homoscedasticity" />
          <AssumCard n={4} title="Normality" color="var(--c-neural)"
            body="The residuals follow a roughly normal distribution (matters most for inference)."
            href="/learn/linear-regression/normality-of-residuals" />
          <AssumCard n={5} title="No multicollinearity" color="var(--bad)"
            body="Predictors are not near-perfectly correlated with each other."
            href="/learn/linear-regression/multicollinearity" />
        </div>

        <p>
          These go by the acronym <strong>LINE + M</strong> (Linearity,
          Independence, Normality, Equal variance, no Multicollinearity) —
          though many textbooks list them differently. The first three matter
          most for <em>predictions</em>; normality matters primarily for{" "}
          <em>inference</em>; multicollinearity destabilises the{" "}
          <em>coefficients</em>.
        </p>

        <Callout color="var(--c-regression)" title={<>Three words you&rsquo;ll meet before their own pages</>}>
          The next pages keep mentioning them, and the chapter on inference explains them properly. Until then, this is all you need.
          <ul style={{ margin: "8px 0 0", paddingLeft: "1.2em" }}>
            <li><strong>Standard error:</strong> how much a coefficient would wobble if you collected the data again. A slope of 3 with a standard error of 0.5 is solid. With a standard error of 4, it could just as well be zero.</li>
            <li><strong>Confidence interval:</strong> the range of values that fit your data, roughly the coefficient plus or minus two standard errors. So 3 with an error of 0.5 gives about 2 to 4.</li>
            <li><strong>p-value:</strong> how often pure luck would give you something at least this extreme. A small one, say below 0.05, means &ldquo;hard to blame on luck&rdquo;. In the tests on the next pages, a small p-value is the <em>bad</em> news: the assumption is probably broken.</li>
          </ul>
          <span style={{ display: "block", marginTop: 8 }}>
            Want the full story now? It starts with <Link href="/learn/linear-regression/confidence-intervals" style={{ color: "var(--brand)", textDecoration: "none" }}>confidence intervals</Link>.
          </span>
        </Callout>

        <h2>How to spot violations: residual plots</h2>
        <p>
          Nearly all assumption diagnostics come down to looking at the{" "}
          <strong>residuals</strong> — the differences between what the model
          predicted and what actually happened. If the model is correctly
          specified and the assumptions hold, residuals should look like random
          noise: no patterns, no fanning, no outliers.
        </p>
        <p>
          The most important diagnostic is the <strong>residual-vs-fitted</strong>{" "}
          plot. Select each scenario below and watch how the pattern in the
          right panel signals each type of violation.
        </p>

        <LabFrame
          tryThis={<>Go through the four tabs and look only at the left-hand plot. Which problems can you see there? Then go round again with the right-hand one.</>}
          insight={<>On the left the fan hides: the points still hug the line. On the right you can’t miss it, because the line has been taken away and only the mistakes are left. In the last tab, notice the scale as well. One point is off by 1.5, and next to it everybody else’s errors look like nothing.</>}
        >
          <AssumptionsDiagnosticLab />
        </LabFrame>

        <h2>The order of concern</h2>
        <div style={priorityList}>
          <PriorityRow n={1} title="Linearity" color="var(--c-regression)"
            impact="Systematic bias in predictions — the model is fitting the wrong shape."
            fix="Add polynomial terms, transform features, or switch to a non-linear model." />
          <PriorityRow n={2} title="Homoscedasticity" color="var(--good)"
            impact="Standard errors and confidence intervals are wrong — inference is unreliable."
            fix="Weighted least squares, log-transform the outcome, or use robust standard errors." />
          <PriorityRow n={3} title="Independence" color="var(--brand)"
            impact="Standard errors are under-estimated — p-values are too small."
            fix="Add lag features, use mixed-effects models, or cluster standard errors." />
          <PriorityRow n={4} title="Normality" color="var(--c-neural)"
            impact="Only matters for inference in small samples. Central limit theorem helps for large N."
            fix="Log-transform skewed outcomes; check for outliers." />
          <PriorityRow n={5} title="No multicollinearity" color="var(--bad)"
            impact="Coefficients are unstable — small data changes flip their signs."
            fix="Drop one correlated predictor, use PCA, or apply Ridge regularisation." />
        </div>

        <Callout color="var(--c-neural)" title={<>A practical perspective</>}>
          In practice, assumptions are rarely perfectly satisfied. The goal
            isn't perfection — it's assessing whether violations are severe
            enough to materially affect your conclusions. A mild non-normality
            in a large dataset? Essentially harmless. Severe heteroscedasticity?
            Fix it before reporting standard errors.
        </Callout>

        <PrevNext
          prev={{ href: "/learn/linear-regression/polynomial-and-interaction-terms", label: "Polynomial & interaction terms" }}
          next={{ href: "/learn/linear-regression/linearity", label: "Linearity" }}
        />
      </div>
    </article>
  );
}

function AssumCard({ n, title, color, body, href }: { n: number; title: string; color: string; body: string; href: string }) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <div style={{
        background: `color-mix(in srgb, ${color} 5%, var(--surface-2))`,
        border: `1px solid color-mix(in srgb, ${color} 18%, var(--border))`,
        borderRadius: 14, padding: "12px 14px",
        transition: "transform 0.15s, box-shadow 0.15s",
        cursor: "pointer",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <span style={{
            width: 24, height: 24, borderRadius: 7, background: color,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700, color: "var(--surface)", flexShrink: 0,
          }}>{n}</span>
          <span className="font-display" style={{ fontSize: 14, fontWeight: 600, color }}>{title}</span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "var(--muted)", lineHeight: 1.6 }}>{body}</p>
      </div>
    </Link>
  );
}

function PriorityRow({ n, title, color, impact, fix }: { n: number; title: string; color: string; impact: string; fix: string }) {
  return (
    <div style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
      <span style={{
        width: 26, height: 26, borderRadius: 8, background: color, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 13, fontWeight: 700, color: "var(--surface)",
      }}>{n}</span>
      <div>
        <div className="font-display" style={{ fontSize: 13.5, fontWeight: 600, color, marginBottom: 3 }}>{title}</div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}><strong style={{ color: "var(--ink)" }}>Impact:</strong> {impact}</div>
        <div style={{ fontSize: 13, color: "var(--muted)" }}><strong style={{ color: "var(--ink)" }}>Fix:</strong> {fix}</div>
      </div>
    </div>
  );
}

const fiveGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10, margin: "1.4rem 0" };
const priorityList: React.CSSProperties = { margin: "1.4rem 0" };
