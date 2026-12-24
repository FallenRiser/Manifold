import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TaylorLab } from "@/components/labs/TaylorLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { TAYLOR_PROBLEMS } from "@/content/math/taylor";

export const metadata = {
  title: "Series and Taylor expansion — Manifold",
  description:
    "Endless sums that end up at a number, and functions written as endless polynomials. Geometric series, the expansions worth knowing, building new ones from old, reading derivatives off coefficients, how large the error is, and where it all stops working. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "9px 18px 9px 0", textAlign: "left", verticalAlign: "middle" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function TaylorPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Calculus", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 55 minutes, and the practice is most of it"
        title={<>Series and Taylor expansion</>}
        intro={<>A calculator can only add and multiply. Press the sine key and it still answers, because near any point a smooth function is a polynomial in disguise. How good is the
          disguise?</>}
      />

      <div className="lesson">
        <h2>Endless sums that stop growing</h2>
        <p>
          In a <strong>geometric series</strong> each term is the one before times <M>q</M>. If <M>{r`|q| < 1`}</M>, the terms fade fast enough for the total to be finite:
        </p>
        <MathBlock>{r`1 + q + q^2 + \cdots + q^{n-1} = \frac{1 - q^n}{1 - q}, \qquad 1 + q + q^2 + \cdots = \frac{1}{1 - q}.`}</MathBlock>
        <p>
          If a series starts later, pull its first term out: it&rsquo;s always <em>first term over <M>{r`1 - q`}</M></em>. Differentiate the second formula and you get one for sums with an{" "}
          <M>n</M> in front:
        </p>
        <MathBlock>{r`1 + 2q + 3q^2 + 4q^3 + \cdots = \frac{1}{(1-q)^2}.`}</MathBlock>
        <p>
          In a double sum where the terms split into a part with <M>i</M> and a part with <M>j</M>, and each runs over its own full range, the sum is just the product of two single ones.
        </p>
        <p>
          Terms that go to 0 aren&rsquo;t enough. <M>{r`1 + \tfrac12 + \tfrac13 + \cdots`}</M> grows for ever, though slowly. <M>{r`\sum \tfrac1{n^p}`}</M> is finite only for{" "}
          <M>{r`p > 1`}</M>, just as with <Link href="/learn/math-foundations/integrals" style={link}>endless areas</Link>. With signs that take turns, going steadily down to 0 is enough.
        </p>

        <h2>A function as an endless polynomial</h2>
        <p>
          Suppose <M>{r`f(x) = a_0 + a_1x + a_2x^2 + \cdots`}</M>. Put in 0 and you get <M>{r`a_0 = f(0)`}</M>. Differentiate once, put in 0, and you get <M>{r`a_1 = f'(0)`}</M>. Each step
          sets one more coefficient free:
        </p>
        <MathBlock>{r`a_n = \frac{f^{(n)}(0)}{n!}, \qquad f(x) = f(0) + f'(0)\,x + \frac{f''(0)}{2!}\,x^2 + \frac{f'''(0)}{3!}\,x^3 + \cdots`}</MathBlock>
        <p>
          That&rsquo;s the <strong>Taylor series</strong> around 0. Around another point <M>a</M>, use the derivatives at <M>a</M> and powers of <M>{r`x - a`}</M>. Cut it off and you have a
          polynomial that shares its value, slope, bend and so on with <M>f</M> at that point.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 440 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>know by heart</th><th style={cell}></th><th style={cell}>works for</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}><M>{r`e^x`}</M></td><td style={cell}><M>{r`1 + x + \tfrac{x^2}{2!} + \tfrac{x^3}{3!} + \cdots`}</M></td><td style={cell}>all <M>x</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`\sin x`}</M></td><td style={cell}><M>{r`x - \tfrac{x^3}{3!} + \tfrac{x^5}{5!} - \cdots`}</M></td><td style={cell}>all <M>x</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`\cos x`}</M></td><td style={cell}><M>{r`1 - \tfrac{x^2}{2!} + \tfrac{x^4}{4!} - \cdots`}</M></td><td style={cell}>all <M>x</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`\tfrac1{1-x}`}</M></td><td style={cell}><M>{r`1 + x + x^2 + x^3 + \cdots`}</M></td><td style={cell}><M>{r`|x| < 1`}</M></td></tr>
              <tr style={line}><td style={cell}><M>{r`\ln(1 + x)`}</M></td><td style={cell}><M>{r`x - \tfrac{x^2}2 + \tfrac{x^3}3 - \cdots`}</M></td><td style={cell}><M>{r`-1 < x \le 1`}</M></td></tr>
              <tr><td style={cell}><M>{r`(1 + x)^a`}</M></td><td style={cell}><M>{r`1 + ax + \tfrac{a(a-1)}{2}x^2 + \cdots`}</M></td><td style={cell}><M>{r`|x| < 1`}</M></td></tr>
            </tbody>
          </table>
        </div>

        <PredictPrompt
          accent={LIME}
          prompt={<>You want <M>{r`\ln 2.5`}</M>, so you put <M>{r`x = 1.5`}</M> into the series for <M>{r`\ln(1 + x)`}</M>. Is the answer better with 4 terms or with 12?</>}
          options={["With 12, more terms always help", "With 4", "Equally good"]}
          nudge="Locked in. Choose the log in the lab, set x to 1.5 and add terms."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Add terms for sine and watch the fit spread outwards. Then do the same for the log at <M>{r`x = 1.5`}</M>, and move <M>x</M> back until more terms start to help.</>}
          insight={<>For sine, more terms fit a longer and longer stretch. For the log, everything beyond 1 gets <em>worse</em> with each term. The series can&rsquo;t reach past the distance to
            the nearest trouble, and <M>{r`\ln(1+x)`}</M> has trouble at −1.</>}
        >
          <TaylorLab />
        </LabFrame>

        <h2>Build new ones from old</h2>
        <p>
          You rarely need to differentiate. Put something in for <M>x</M>, multiply by a power, differentiate or integrate the whole series term by term:
        </p>
        <MathBlock>{r`e^{-x^2} = 1 - x^2 + \frac{x^4}{2!} - \cdots, \qquad \frac{x}{1 + x^2} = x - x^3 + x^5 - \cdots, \qquad \arctan x = x - \frac{x^3}3 + \frac{x^5}5 - \cdots`}</MathBlock>
        <p>
          An even function has only even powers, and an odd one only odd powers. That&rsquo;s a quick check.
        </p>

        <Callout color={LIME} title="Read high derivatives off the series">
          <p style={{ marginBottom: 0 }}>
            The formula works backwards too: <M>{r`f^{(n)}(0) = n! \cdot a_n`}</M>. To get the 8th derivative of <M>{r`e^{-x^2}`}</M> at 0, nobody differentiates eight times. The{" "}
            <M>{r`x^8`}</M> term is <M>{r`\tfrac{x^8}{4!}`}</M>, so the answer is <M>{r`\tfrac{8!}{4!} = 1680`}</M>. And if a power is missing, that derivative is 0.
          </p>
        </Callout>

        <h2>How far off are you?</h2>
        <p>
          After the term with <M>{r`x^n`}</M>, the error is about the size of the first term you left out. Exactly:
        </p>
        <MathBlock>{r`\text{error} = \frac{f^{(n+1)}(c)}{(n+1)!}\,x^{n+1} \qquad\text{for some } c \text{ between } 0 \text{ and } x.`}</MathBlock>
        <p>
          You don&rsquo;t know <M>c</M>, so use the largest value the derivative can have there. If signs take turns and the terms shrink, the error is smaller than the first term left out.
        </p>

        <h2>Limits in one line</h2>
        <p>
          Series settle the <Link href="/learn/math-foundations/limits" style={link}>limits</Link> in which everything cancels. Write out both parts until something survives:
        </p>
        <MathBlock>{r`\frac{\sin x - x}{x^3} = \frac{-\frac{x^3}6 + \frac{x^5}{120} - \cdots}{x^3} \;\to\; -\frac16.`}</MathBlock>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeTaylor} />
        <CodeOutput>{outTaylor}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="4/3, 2"
          title="Two endless sums"
          technique="first term over 1 − q; a derivative for the factor n"
          given={<>Find <M>{r`\displaystyle\sum_{n=2}^\infty\left(\tfrac23\right)^n`}</M> and <M>{r`\displaystyle\sum_{n=1}^\infty\frac{n}{2^n}`}</M>.</>}
          read={<>The first starts at 2. The second has an extra <M>n</M>.</>}
          plan={<>Pull out the first term. For the second, bring it to the form <M>{r`1 + 2q + 3q^2 + \cdots`}</M>.</>}
          steps={[
            { math: r`\frac{(2/3)^2}{1 - 2/3} = \frac{4/9}{1/3} = \frac43`, why: <>First term over <M>{r`1 - q`}</M>.</> },
            { math: r`\tfrac12\left(1 + 2 \cdot \tfrac12 + 3 \cdot \tfrac14 + \cdots\right) = \tfrac12 \cdot \frac{1}{(1 - 1/2)^2} = 2`, why: <>One factor <M>{r`\tfrac12`}</M> taken out.</> },
          ]}
          answer={<><M>{r`\tfrac43`}</M> and 2.</>}
          check={<>The second is the average number of flips until the first head.</>}
          trap={<>Using <M>{r`\tfrac1{1-q} = 3`}</M> for the first. That includes the terms for 0 and 1.</>}
        />

        <Worked
          n={2}
          verify="-362880, 0"
          title="The ninth derivative"
          technique="find one coefficient, and multiply by the factorial"
          given={<>Find <M>{r`f^{(9)}(0)`}</M> and <M>{r`f^{(8)}(0)`}</M> for <M>{r`f(x) = \dfrac{x^3}{1 + x^2}`}</M>.</>}
          read={<>Differentiating a fraction nine times is hopeless.</>}
          plan={<>Expand <M>{r`\tfrac1{1 + x^2}`}</M> as a geometric series with <M>{r`q = -x^2`}</M>, and look for the power 9.</>}
          steps={[
            { math: r`f(x) = x^3(1 - x^2 + x^4 - x^6 + \cdots) = x^3 - x^5 + x^7 - x^9 + \cdots`, why: <>Multiply through.</> },
            { math: r`a_9 = -1 \;\Rightarrow\; f^{(9)}(0) = -9! = -362880`, why: <>Coefficient times factorial.</> },
            { math: r`a_8 = 0 \;\Rightarrow\; f^{(8)}(0) = 0`, why: <>No even powers.</> },
          ]}
          answer={<>−362880 and 0.</>}
          check={<><M>f</M> is odd, so every even derivative at 0 has to be 0.</>}
          trap={<>Answering −1. The coefficient isn&rsquo;t the derivative yet.</>}
        />

        <Worked
          n={3}
          verify="1/3, 1/6"
          title="When everything cancels"
          technique="expand until something is left"
          given={<>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{e^x - e^{-x} - 2x}{x^3}`}</M> and <M>{r`\displaystyle\lim_{x \to 0}\frac{x - \sin x}{x^3}`}</M>.</>}
          read={<>Both tops start with a power higher than 1. The bottom tells you how far to expand.</>}
          plan={<>Write out the terms up to <M>{r`x^3`}</M>.</>}
          steps={[
            { math: r`e^x - e^{-x} = 2x + \frac{2x^3}{3!} + \cdots \;\Rightarrow\; \frac{2/6}{1} = \frac13`, why: <>Even powers cancel, and then the <M>{r`2x`}</M>.</> },
            { math: r`x - \left(x - \frac{x^3}6 + \cdots\right) = \frac{x^3}6 - \cdots \;\Rightarrow\; \frac16`, why: <>The first term that survives decides.</> },
          ]}
          answer={<><M>{r`\tfrac13`}</M> and <M>{r`\tfrac16`}</M>.</>}
          check={<>Three rounds of L&rsquo;Hôpital give the same, with three times the work.</>}
          trap={<>Stopping at <M>{r`\sin x \approx x`}</M>, which makes the top 0.</>}
        />

        <Worked
          n={4}
          verify="1.105, 1.00995"
          title="By hand, to several places"
          technique="a short polynomial, and the first term left out as the error"
          given={<>Estimate <M>{r`e^{0.1}`}</M> with terms up to <M>{r`x^2`}</M>, and <M>{r`\sqrt{1.02}`}</M> with terms up to <M>{r`x^2`}</M>.</>}
          read={<>Both are close to a point where everything is known.</>}
          plan={<>For the root, use <M>{r`(1 + x)^{1/2}`}</M> with <M>{r`x = 0.02`}</M>.</>}
          steps={[
            { math: r`1 + 0.1 + \frac{0.01}2 = 1.105`, why: <>Left out: <M>{r`\tfrac{0.001}6 \approx 0.00017`}</M>.</> },
            { math: r`1 + \frac{0.02}2 - \frac{0.02^2}8 = 1 + 0.01 - 0.00005 = 1.00995`, why: <><M>{r`\tfrac{a(a-1)}2 = -\tfrac18`}</M> for <M>{r`a = \tfrac12`}</M>.</> },
          ]}
          answer={<>1.105 and 1.00995.</>}
          check={<>The true values are 1.10517 and 1.0099505.</>}
          trap={<>Putting 1.02 in for <M>x</M>. The series is in the distance from 1.</>}
        />

        <Proof title="why the error looks like the next term" color={LIME}>
          <p>
            Let <M>P</M> be the polynomial up to degree <M>n</M>, and fix <M>x</M>. Choose the number <M>K</M> so that <M>{r`f(x) = P(x) + Kx^{n+1}`}</M> exactly. We want to know{" "}
            <M>K</M>. Look at
          </p>
          <MathBlock>{r`g(t) = f(t) - P(t) - Kt^{n+1}.`}</MathBlock>
          <p>
            It&rsquo;s 0 at <M>x</M> by the choice of <M>K</M>. At 0, <M>g</M> and its first <M>n</M> derivatives are all 0, because <M>P</M> copies them from <M>f</M>. Now use{" "}
            <Link href="/learn/math-foundations/continuity-and-differentiability" style={link}>Rolle</Link> again and again. <M>g</M> is 0 at 0 and at <M>x</M>, so <M>{r`g'`}</M> is 0 at some{" "}
            <M>{r`x_1`}</M> between. <M>{r`g'`}</M> is 0 at 0 and at <M>{r`x_1`}</M>, so <M>{r`g''`}</M> is 0 at some <M>{r`x_2`}</M>. After <M>{r`n + 1`}</M> steps there&rsquo;s a{" "}
            <M>c</M> with
          </p>
          <MathBlock>{r`0 = g^{(n+1)}(c) = f^{(n+1)}(c) - K\,(n+1)! \qquad\Rightarrow\; K = \frac{f^{(n+1)}(c)}{(n+1)!}.`}</MathBlock>
          <p>
            For <M>{r`e^x`}</M>, sine and cosine the derivatives stay bounded on any interval while <M>{r`(n+1)!`}</M> outgrows every power. So the error goes to 0 for every <M>x</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Recognising a series you know, wearing a costume. Which function has these coefficients? What does the whole thing equal in terms of itself?
        </p>
        <Practice accent={LIME} problems={TAYLOR_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/continuity-and-differentiability", label: <>← Continuity and differentiability</> }}
          next={{ href: "/learn/math-foundations/maxima-and-minima", label: <>Next up · Maxima and minima →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: gradient descent trusts the first two terms of this series, and{" "}
          <Link href="/learn/boosting/newton-boosting" style={link}>Newton boosting</Link> trusts the first three.
        </p>
      </div>
    </article>
  );
}

const codeTaylor = `def partial(x, terms, term):
    return sum(term(x, n) for n in range(terms))

sine = lambda x, n: (-1)**n * x**(2 * n + 1) / math.factorial(2 * n + 1)
log1 = lambda x, n: (-1)**n * x**(n + 1) / (n + 1)

print("error with this many terms       2          4          8         12")
for name, x, term, true in [("sin 1      ", 1, sine, math.sin(1)), ("sin 5      ", 5, sine, math.sin(5)),
                            ("ln(1 + 0.5)", 0.5, log1, math.log(1.5)), ("ln(1 + 1.5)", 1.5, log1, math.log(2.5))]:
    print(name, "           ", *[f"{abs(partial(x, k, term) - true):10.5f}" for k in (2, 4, 8, 12)])`;

const outTaylor = `error with this many terms       2          4          8         12
sin 1                      0.00814    0.00000    0.00000    0.00000
sin 5                     14.87441    4.33373    0.00200    0.00000
ln(1 + 0.5)                0.03047    0.00442    0.00015    0.00001
ln(1 + 1.5)                0.54129    0.68192    1.82437    6.26817`;
