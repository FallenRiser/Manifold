import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { ADAPTIVE_PROBLEMS } from "@/content/optimisation/adaptive";

export const metadata = {
  title: "AdaGrad, RMSProp and Adam by hand — Manifold",
  description:
    "One, two and three steps of the optimisers that scale every weight, with bias correction, weight decay and sudden jumps. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function AdaptiveByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practice"]}
        title={<>AdaGrad, RMSProp and Adam by hand</>}
        intro={<>Two slopes, a sum of squares, a root, a division. The famous optimisers are short enough for the back of an envelope. Let&rsquo;s do one step of each.</>}
      />

      <div className="lesson">
        <h2>The three rules next to each other</h2>
        <MathBlock>{r`\text{AdaGrad:}\quad s \leftarrow s + g^2, \qquad \text{step} = \eta\,\frac{g}{\sqrt s}`}</MathBlock>
        <MathBlock>{r`\text{RMSProp:}\quad s \leftarrow \rho\,s + (1 - \rho)\,g^2, \qquad \text{step} = \eta\,\frac{g}{\sqrt s}`}</MathBlock>
        <MathBlock>{r`\text{Adam:}\quad m \leftarrow \beta_1 m + (1 - \beta_1)\,g, \quad s \leftarrow \beta_2 s + (1 - \beta_2)\,g^2, \qquad \text{step} = \eta\,\frac{m/(1 - \beta_1^t)}{\sqrt{s/(1 - \beta_2^t)}}`}</MathBlock>
        <p>
          The weight moves by minus the step. The tiny number that programs add below is left out here. Every weight has its own m and s, so you can always do one weight at a time.
        </p>

        <FastRoute
          accent={AMBER}
          moves={[
            [<>&ldquo;AdaGrad, a few steps&rdquo;</>, <>Add the new square <em>first</em>, then divide by the root.</>],
            [<>&ldquo;Adam, the first step&rdquo;</>, <>Don&rsquo;t calculate. It&rsquo;s the step size, with the sign of the slope.</>],
            [<>&ldquo;All slopes are 100 times larger&rdquo;</>, <>Adam, RMSProp and AdaGrad take the same steps as before. Plain descent takes steps that are 100 times larger.</>],
            [<>&ldquo;With weight decay&rdquo;</>, <>AdamW: subtract step size times decay times weight, separately. L2: put decay times weight into the slope, and then it gets scaled.</>],
          ]}
          heart={[<>AdaGrad with slopes that stay the same: step <M>{r`\eta/\sqrt t`}</M>.</>, <>RMSProp and Adam with slopes that stay the same: step <M>{r`\eta`}</M>.</>]}
          careful={[<>The square goes in before you divide, also in the very first step.</>, <>t starts at 1, not at 0.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={AMBER} verify="1, 4/5, 12/13"
          title="AdaGrad with three slopes"
          technique="keep the sum of squares, then divide"
          given={<>One weight sees the slopes 3, 4 and 12, one after the other. The step size is 1. How large are AdaGrad&rsquo;s three steps?</>}
          read={<>Only the steps are asked for, not where the weight is.</>}
          plan={<>Keep one running number, the sum of the squares. Before each step, add the new square to it.</>}
          steps={[
            { do: <>First slope: the sum is just its own square.</>, math: r`s = 3^2 = 9, \qquad \frac{3}{\sqrt 9} = 1` },
            { do: <>Second slope: add 16.</>, math: r`s = 9 + 16 = 25, \qquad \frac{4}{\sqrt{25}} = \tfrac45` },
            { do: <>Third slope: add 144.</>, math: r`s = 25 + 144 = 169, \qquad \frac{12}{\sqrt{169}} = \tfrac{12}{13}` },
          ]}
          answer={<>1, then 4/5, then 12/13.</>}
          check={<>No step is larger than the step size. That&rsquo;s always so with AdaGrad, because the root contains the slope&rsquo;s own square. The slopes differ by a factor of 4, and the steps by hardly anything.</>}
          trap={<>If you divide first and add the square afterwards, the first step divides by zero.</>}
        />

        <Worked
          n={2} accent={AMBER} verify="2, 1.512, 1"
          title="RMSProp gets going"
          technique="a fading mean, and where it settles"
          given={<>All slopes are 2, <M>{r`\rho = 0.75`}</M>, the step size is 1 and <M>{r`s = 0`}</M> at the start. How large are the first and the second step? And where does the size of the steps settle in the long run?</>}
          read={<>The same slope again and again. What does the fading mean make of it?</>}
          plan={<>Two steps by hand. For the long run, ask which value of s no longer changes.</>}
          steps={[
            { do: <>First step: a quarter of the square goes in.</>, math: r`s = 0.25 \cdot 4 = 1, \qquad \frac{2}{\sqrt1} = 2` },
            { do: <>Second step: three quarters of the old value stay.</>, math: r`s = 0.75\cdot 1 + 0.25\cdot 4 = 1.75, \qquad \frac{2}{\sqrt{1.75}} \approx 1.512` },
            { do: <>In the long run, s settles at the square itself.</>, math: r`s = 0.75\,s + 0.25\cdot 4 \quad\Rightarrow\quad s = 4, \qquad \frac{2}{\sqrt4} = 1` },
          ]}
          answer={<>2, about 1.512, and 1 in the long run.</>}
          check={<>The first steps are <em>larger</em> than the step size, because s starts too low. With <M>{r`\rho = 0.99`}</M> the first step would be ten times the step size. That&rsquo;s the reason for Adam&rsquo;s correction.</>}
        />

        <Worked
          n={3} accent={AMBER} verify="0.01, 0.01, 3.162"
          title="Two very different weights"
          technique="look for what cancels before you calculate"
          given={<>In Adam&rsquo;s first step, one weight has the slope 0.0001 and another one 500. The step size is 0.01, with the usual <M>{r`\beta_1 = 0.9`}</M> and <M>{r`\beta_2 = 0.999`}</M>. How far does each of them move? And how many times as far would they move without the correction?</>}
          read={<>You could work out four fading means. Or you look at the formula first.</>}
          plan={<>Write the first step with a letter for the slope. Nearly everything cancels, and then the two numbers don&rsquo;t matter at all.</>}
          steps={[
            { do: <>For <M>{r`t = 1`}</M>, both means hold a single value, and the correction takes out exactly the factor in front.</>, math: r`\hat m = \frac{(1 - \beta_1)\,g}{1 - \beta_1} = g, \qquad \hat s = \frac{(1 - \beta_2)\,g^2}{1 - \beta_2} = g^2` },
            { do: <>So the step doesn&rsquo;t depend on the size of the slope.</>, math: r`\eta\,\frac{g}{\sqrt{g^2}} = \eta = 0.01` },
            { do: <>Without the correction, the two factors stay.</>, math: r`\frac{1 - \beta_1}{\sqrt{1 - \beta_2}} = \frac{0.1}{\sqrt{0.001}} \approx \frac{0.1}{0.0316} \approx 3.162` },
          ]}
          answer={<>Both move by 0.01. Without the correction it would be 3.162 times as far.</>}
          check={<>The slopes differ by a factor of five million, and the steps are the same. That&rsquo;s Adam&rsquo;s whole character in a single line.</>}
          trap={<>Many people expect the uncorrected step to be too small, because both means are. But the lower one is <em>under a root and below the line</em>.</>}
        />

        <Worked
          n={4} accent={AMBER} verify="1, 0.927"
          title="Adam, two steps in full"
          technique="both means, both corrections, then divide"
          given={<>The slopes are 1 and then 3. To keep the numbers small, take <M>{r`\beta_1 = \beta_2 = 0.5`}</M> and the step size 1. How large are the two steps?</>}
          read={<>The complete algorithm once, with nothing left out.</>}
          plan={<>For each step: update m, update s, correct both, divide. The correction after step t is <M>{r`1 - 0.5^t`}</M>.</>}
          parts={[
            { title: <>Step 1</>, steps: [
              { do: <>Update both means with the slope 1.</>, math: r`m = 0.5\cdot 1 = 0.5, \qquad s = 0.5\cdot 1^2 = 0.5` },
              { do: <>Correct them with 1 &minus; 0.5 = 0.5.</>, math: r`\hat m = 1, \qquad \hat s = 1, \qquad \text{step} = \frac{1}{\sqrt1} = 1` },
            ], so: <>1, as in every first step.</> },
            { title: <>Step 2</>, steps: [
              { do: <>Update both means with the slope 3.</>, math: r`m = 0.5\cdot 0.5 + 0.5\cdot 3 = 1.75, \qquad s = 0.5\cdot 0.5 + 0.5\cdot 9 = 4.75` },
              { do: <>Now the correction is 1 &minus; 0.25 = 0.75.</>, math: r`\hat m = \frac{1.75}{0.75} \approx 2.333, \qquad \hat s = \frac{4.75}{0.75} \approx 6.333` },
              { do: <>Divide by the root.</>, math: r`\frac{2.333}{\sqrt{6.333}} \approx \frac{2.333}{2.517} \approx 0.927` },
            ], so: <>About 0.927.</> },
          ]}
          answer={<>1, and then about 0.927.</>}
          check={<>The corrected mean 2.333 lies between 1 and 3 and closer to 3, because the newer slope counts twice as much: <M>{r`(1 + 2\cdot 3)/3`}</M>. And the step is below 1, because the two slopes differ. Only slopes that agree completely give a full step.</>}
        />

        <Callout color={AMBER} title="What's worth remembering">
          <p style={{ marginBottom: 0 }}>
            All three divide a slope by the usual size of that weight&rsquo;s slopes. AdaGrad means &ldquo;usual since the beginning&rdquo;, RMSProp &ldquo;usual lately&rdquo;, and Adam also smooths what stands on top. The reasons are on the pages about <Link href={`${R}/adagrad`} style={link}>AdaGrad</Link>, <Link href={`${R}/rmsprop`} style={link}>RMSProp</Link> and{" "}
            <Link href={`${R}/adam`} style={link}>Adam</Link>.
          </p>
        </Callout>

        <Practice problems={ADAPTIVE_PROBLEMS} accent={AMBER} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/first-steps", label: "Why Adam corrects its first steps" }} next={{ href: "/learn/optimisation/adamw", label: "Weight decay, done right" }} />
    </article>
  );
}
