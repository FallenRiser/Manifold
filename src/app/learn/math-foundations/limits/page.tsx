import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { LimitZoomLab } from "@/components/labs/LimitZoomLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { LIMIT_PROBLEMS } from "@/content/math/limits";

export const metadata = {
  title: "Limits — Manifold",
  description:
    "Where a function is heading, even when it never gets there. Clearing 0/0 by algebra, the few standard limits behind most others, limits at infinity, L'Hôpital's rule and when it's allowed, and what to do with 1 to the infinity. A zoom lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function LimitsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Calculus", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 55 minutes, and the practice is most of it"
        title={<>Limits</>}
        intro={<>Put <M>{r`x = 0`}</M> into <M>{r`(1 + x)^{1/x}`}</M> and you get 1 to the power of one over zero, which means nothing. Yet just beside 0 the function is perfectly calm. What
          is it heading for?</>}
      />

      <div className="lesson">
        <h2>Where is it heading?</h2>
        <p>
          <M>{r`\lim_{x \to a} f(x) = L`}</M> says that <M>{r`f(x)`}</M> gets as close to <M>L</M> as you like, once <M>x</M> is close enough to <M>a</M>. What happens{" "}
          <em>at</em> <M>a</M> plays no part. The value there may be missing, or different.
        </p>
        <p>
          You can come from the left or from the right. Those are the <strong>one-sided limits</strong>, and the limit exists only if both agree. For{" "}
          <M>{r`|x|/x`}</M> at 0, the left gives −1 and the right gives 1, so there&rsquo;s no limit.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>As <M>x</M> goes to 0, the base of <M>{r`(1 + x)^{1/x}`}</M> goes to 1 and the exponent to infinity. What does the whole thing do?</>}
          options={["Goes to 1, like the base", "Grows without limit, like the exponent", "Settles near 2.718", "Never settles"]}
          nudge="Locked in. Choose it in the lab and zoom in on 0."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Zoom in on 0 for each function and compare the left value with the right one. Two of the five have no limit. Which two, and for what reason?</>}
          insight={<>Base and exponent pull in opposite directions, and they settle on <M>{r`e = 2.718`}</M>. <M>{r`|x|/x`}</M> has no limit because its two sides disagree, however far you
            zoom. <M>{r`\sin(1/x)`}</M> has none because it never stops swinging.</>}
        >
          <LimitZoomLab />
        </LabFrame>

        <h2>Step one: just put it in</h2>
        <p>
          Limits of sums, products and quotients split, as long as each part has a limit and you don&rsquo;t divide by 0. For any function without a break at <M>a</M>, the limit is the
          value. So try that first. If you get a number, you&rsquo;re done. If you get a nonzero number over 0, it runs off to infinity.
        </p>
        <p>
          The interesting cases are the ones where the parts fight: <M>{r`\tfrac00, \tfrac\infty\infty, 0 \cdot \infty, \infty - \infty, 1^\infty, 0^0`}</M>. These are not answers.
          They say: <em>do some work first</em>.
        </p>

        <h2>0/0 usually means a common factor</h2>
        <p>If top and bottom are both 0 at <M>a</M>, both contain a factor <M>{r`x - a`}</M>. Find it and cancel it:</p>
        <MathBlock>{r`\lim_{x \to 2} \frac{x^2 - 4}{x - 2} = \lim_{x\to2} (x + 2) = 4.`}</MathBlock>
        <p>With roots, multiply top and bottom by the same thing with the other sign. The roots disappear on one side:</p>
        <MathBlock>{r`\frac{\sqrt{x + 4} - 2}{x} = \frac{(x + 4) - 4}{x\left(\sqrt{x+4} + 2\right)} \qquad = \frac{1}{\sqrt{x + 4} + 2} \;\to\; \frac14.`}</MathBlock>

        <h2>A handful of limits behind all the others</h2>
        <MathBlock>{r`\frac{\sin x}{x} \to 1, \qquad \frac{1 - \cos x}{x^2} \to \frac12, \qquad \frac{e^x - 1}{x} \to 1, \qquad \frac{\ln(1+x)}{x} \to 1, \qquad \frac{(1+x)^a - 1}{x} \to a \qquad (x \to 0)`}</MathBlock>
        <p>
          Each says how a function behaves right next to 0: <M>{r`\sin x \approx x`}</M>, <M>{r`\cos x \approx 1 - \tfrac{x^2}2`}</M>, <M>{r`e^x \approx 1 + x`}</M>. Inside a product or a
          quotient you may swap one for the other. In a sum or difference you may not, because the parts you dropped may be all that&rsquo;s left.
        </p>

        <h2>Far out, only the biggest term counts</h2>
        <p>
          For <M>{r`x \to \infty`}</M>, divide top and bottom by the strongest term, using the <Link href="/learn/math-foundations/functions-and-growth" style={link}>growth order</Link>.
          Everything weaker goes to 0:
        </p>
        <MathBlock>{r`\frac{3x^2 - x}{2x^2 + 5} \to \frac32, \qquad \frac{x^{50}}{e^x} \to 0, \qquad \frac{\ln x}{\sqrt x} \to 0.`}</MathBlock>

        <h2>L&rsquo;Hôpital&rsquo;s rule</h2>
        <p>
          If <M>f</M> and <M>g</M> both go to 0, or both to infinity, then near <M>a</M> their ratio is decided by how fast they do it:
        </p>
        <MathBlock>{r`\lim \frac{f(x)}{g(x)} = \lim \frac{f'(x)}{g'(x)}, \qquad\text{if the right side exists.}`}</MathBlock>
        <p>
          You may repeat it as long as you still have <M>{r`\tfrac00`}</M> or <M>{r`\tfrac\infty\infty`}</M>. Bring other forms into that shape first:{" "}
          <M>{r`x \ln x = \tfrac{\ln x}{1/x}`}</M>.
        </p>

        <Callout color={LIME} title="Check the form before every use">
          <p style={{ marginBottom: 0 }}>
            <M>{r`\tfrac{x^2 + 1}{x + 1}`}</M> at 0 is just 1. L&rsquo;Hôpital would say <M>{r`\tfrac{2x}{1} = 0`}</M>, because the rule was never allowed there. And differentiate the
            top and the bottom <em>separately</em>. This isn&rsquo;t the quotient rule.
          </p>
        </Callout>

        <h2>1 to the infinity: take the log</h2>
        <p>
          When the base goes to 1 and the exponent to infinity, look at <M>{r`\ln f^g = g \ln f`}</M>. Since <M>{r`\ln f \approx f - 1`}</M> near 1, there&rsquo;s a formula worth
          knowing by heart:
        </p>
        <MathBlock>{r`\lim f(x)^{g(x)} = e^{\,\lim\, g(x)\,(f(x) - 1)} \qquad (f \to 1,\ g \to \infty).`}</MathBlock>
        <p>For <M>{r`(1 + \tfrac an)^n`}</M> the exponent is <M>{r`n \cdot \tfrac an = a`}</M>, so it goes to <M>{r`e^a`}</M>. That&rsquo;s compound interest, and the Poisson formula too.</p>

        <h2>Squeeze it</h2>
        <p>
          If <M>f</M> is caught between two functions with the same limit, it has to go there as well. <M>{r`x \sin\tfrac1x`}</M> swings wildly, but it stays between{" "}
          <M>{r`-|x|`}</M> and <M>{r`|x|`}</M>, so it goes to 0.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeLimit} />
        <CodeOutput>{outLimit}</CodeOutput>
        <p>
          The last column is a warning. The true limit is a half, and very close to 0 the computer answers 0. It rounds <M>{r`\cos x`}</M> to exactly 1 there. A table can suggest a limit, and
          it can&rsquo;t prove one.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="5/6, 1/12"
          title="Two ways to clear a zero"
          technique="factor a polynomial, rationalise a root"
          given={<>Find <M>{r`\displaystyle\lim_{x \to 3}\frac{x^2 - x - 6}{x^2 - 9}`}</M> and <M>{r`\displaystyle\lim_{x \to 5}\frac{\sqrt{x + 31} - 6}{x - 5}`}</M>.</>}
          read={<>Both give <M>{r`\tfrac00`}</M> when you put the number in.</>}
          plan={<>The first must contain <M>{r`x - 3`}</M> twice. In the second, get rid of the root.</>}
          steps={[
            { math: r`\frac{(x-3)(x+2)}{(x-3)(x+3)} = \frac{x + 2}{x + 3} \to \frac56`, why: <>Cancel, then put in 3.</> },
            { math: r`\frac{(x + 31) - 36}{(x - 5)(\sqrt{x+31} + 6)} = \frac{1}{\sqrt{x + 31} + 6} \to \frac1{12}`, why: <>Top and bottom times <M>{r`\sqrt{x+31} + 6`}</M>.</> },
          ]}
          answer={<><M>{r`\tfrac56`}</M> and <M>{r`\tfrac1{12}`}</M>.</>}
          check={<>By L&rsquo;Hôpital: <M>{r`\tfrac{2x - 1}{2x} = \tfrac56`}</M> at 3, and <M>{r`\tfrac{1}{2\sqrt{36}} = \tfrac1{12}`}</M>.</>}
          trap={<>Saying that the limit doesn&rsquo;t exist because the bottom is 0. The top is 0 as well, and that changes everything.</>}
        />

        <Worked
          n={2}
          verify="3/2, 3"
          title="Far out"
          technique="divide by the strongest term; rationalise infinity minus infinity"
          given={<>Find <M>{r`\displaystyle\lim_{x \to \infty}\frac{3x^2 - x}{2x^2 + 5}`}</M> and{" "}
            <M>{r`\displaystyle\lim_{x \to \infty}\left(\sqrt{x^2 + 6x} - x\right)`}</M>.</>}
          read={<><M>{r`\tfrac\infty\infty`}</M>, and <M>{r`\infty - \infty`}</M>.</>}
          plan={<>Divide by <M>{r`x^2`}</M>. For the second, turn the difference into a fraction.</>}
          steps={[
            { math: r`\frac{3 - 1/x}{2 + 5/x^2} \to \frac32`, why: <>Everything with <M>x</M> below goes to 0.</> },
            { math: r`\frac{(x^2 + 6x) - x^2}{\sqrt{x^2 + 6x} + x} = \frac{6x}{\sqrt{x^2+6x} + x}`, why: <>The same trick with the other sign.</> },
            { math: r`\frac{6}{\sqrt{1 + 6/x} + 1} \to \frac62 = 3`, why: <>Divide by <M>x</M>.</> },
          ]}
          answer={<><M>{r`\tfrac32`}</M> and 3.</>}
          check={<><M>{r`x^2 + 6x = (x + 3)^2 - 9`}</M>, and far out the 9 doesn&rsquo;t matter. So the root is about <M>{r`x + 3`}</M>.</>}
          trap={<>Saying <M>{r`\sqrt{x^2 + 6x} \approx \sqrt{x^2} = x`}</M>, so the difference is 0. In a difference, the part you dropped is the answer.</>}
        />

        <Worked
          n={3}
          verify="3/5, 2"
          title="Built from the standard ones"
          technique="make each argument match its own denominator"
          given={<>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{\sin 3x}{\tan 5x}`}</M> and <M>{r`\displaystyle\lim_{x \to 0}\frac{1 - \cos 2x}{x\sin x}`}</M>.</>}
          read={<>Only products and quotients, so near 0 each piece may be replaced.</>}
          plan={<><M>{r`\sin u \approx u`}</M>, <M>{r`\tan u \approx u`}</M> and <M>{r`1 - \cos u \approx \tfrac{u^2}2`}</M>.</>}
          steps={[
            { math: r`\frac{\sin 3x}{3x} \cdot \frac{5x}{\tan 5x} \cdot \frac{3x}{5x} \to 1 \cdot 1 \cdot \frac35`, why: <>Give each its own <M>u</M>.</> },
            { math: r`\frac{(2x)^2/2}{x \cdot x} = \frac{2x^2}{x^2} = 2`, why: <>With <M>{r`u = 2x`}</M> in the cosine.</> },
          ]}
          answer={<><M>{r`\tfrac35`}</M> and 2.</>}
          check={<>Exactly, <M>{r`1 - \cos 2x = 2\sin^2x`}</M>, so the second is <M>{r`\tfrac{2\sin x}{x} \to 2`}</M>.</>}
          trap={<>Cancelling the word &ldquo;sin&rdquo;, or writing <M>{r`\sin 3x = 3\sin x`}</M>. The 3 comes out only in the limit.</>}
        />

        <Worked
          n={4}
          verify="54.598, 0.6065"
          title="Two of the kind 1 to the infinity"
          technique="exponent times (base minus 1)"
          given={<>Find <M>{r`\displaystyle\lim_{x \to \infty}\left(\frac{x + 3}{x - 1}\right)^x`}</M> to three decimal places, and{" "}
            <M>{r`\displaystyle\lim_{x \to 0}(\cos x)^{1/x^2}`}</M> to four.</>}
          read={<>Both bases go to 1 and both exponents to infinity.</>}
          plan={<>Use the formula. You need only the limit in the exponent.</>}
          steps={[
            { math: r`x\left(\frac{x+3}{x-1} - 1\right) = \frac{4x}{x - 1} \to 4 \;\Rightarrow\; e^4 = 54.598`, why: <>Base minus 1 is <M>{r`\tfrac4{x-1}`}</M>.</> },
            { math: r`\frac{\cos x - 1}{x^2} \to -\frac12 \;\Rightarrow\; e^{-1/2} = 0.6065`, why: <>A standard limit, with a minus.</> },
          ]}
          answer={<>54.598 and 0.6065.</>}
          check={<>The first base is above 1 and the second below, so one answer is more than 1 and the other less.</>}
          trap={<>Answering 1 because the base goes to 1. The exponent grows just as fast as the base settles.</>}
        />

        <Proof title="why sin x over x goes to 1, and why L'Hôpital works" color={LIME}>
          <p>
            <strong>Sine.</strong> Take a circle with radius 1 and an angle <M>x</M> between 0 and <M>{r`\tfrac\pi2`}</M>. A triangle fits inside the slice of the circle, and the slice fits
            inside a larger triangle. Their areas are
          </p>
          <MathBlock>{r`\tfrac12\sin x \;\le\; \tfrac12 x \;\le\; \tfrac12\tan x.`}</MathBlock>
          <p>
            Divide by <M>{r`\tfrac12\sin x`}</M> and turn it over: <M>{r`\cos x \le \tfrac{\sin x}{x} \le 1`}</M>. Both ends go to 1, and the middle is squeezed. The function is even, so the
            left side does the same.
          </p>
          <p>
            <strong>L&rsquo;Hôpital</strong>, when <M>{r`f(a) = g(a) = 0`}</M>, both have derivatives at <M>a</M>, and <M>{r`g'(a) \ne 0`}</M>:
          </p>
          <MathBlock>{r`\frac{f(x)}{g(x)} = \frac{f(x) - f(a)}{g(x) - g(a)} \qquad = \frac{\big(f(x) - f(a)\big)/(x - a)}{\big(g(x) - g(a)\big)/(x-a)} \;\to\; \frac{f'(a)}{g'(a)}.`}</MathBlock>
          <p>The zeros are what lets you subtract <M>{r`f(a)`}</M> and <M>{r`g(a)`}</M> for free. Without them, the first step is false.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Limits that no rule fits as they stand. Turn a sum into an average, pull the largest term out, or factor before you replace anything.
        </p>
        <Practice accent={LIME} problems={LIMIT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/functions-and-growth", label: <>← Functions: shape, inverse and growth</> }}
          next={{ href: "/learn/math-foundations/derivatives", label: <>Next up · Derivatives: the rate of change →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a <Link href="/learn/math-foundations/derivatives" style={link}>derivative</Link> is a limit of the form <M>{r`\tfrac00`}</M>. And where the sigmoid&rsquo;s limits are
          0 and 1, its slope dies, which is why <Link href="/learn/activation-functions/saturation" style={link}>deep networks used to stall</Link>.
        </p>
      </div>
    </article>
  );
}

const codeLimit = `print("       x   (1+x)^(1/x)    sin(x)/x    (1-cos x)/x^2")
for x in (0.1, 0.001, 0.00001, 0.00000001):
    print(f"{x:8.0e}   {(1 + x)**(1 / x):10.6f}   {math.sin(x) / x:9.6f}   {(1 - math.cos(x)) / x**2:12.6f}")

print()
for x in (10, 1000, 100000):
    print(f"x = {x:6}:  sqrt(x^2 + 6x) - x = {math.sqrt(x * x + 6 * x) - x:.5f}")`;

const outLimit = `       x   (1+x)^(1/x)    sin(x)/x    (1-cos x)/x^2
   1e-01     2.593742    0.998334       0.499583
   1e-03     2.716924    1.000000       0.500000
   1e-05     2.718268    1.000000       0.500000
   1e-08     2.718282    1.000000       0.000000

x =     10:  sqrt(x^2 + 6x) - x = 2.64911
x =   1000:  sqrt(x^2 + 6x) - x = 2.99551
x = 100000:  sqrt(x^2 + 6x) - x = 2.99996`;
