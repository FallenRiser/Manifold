import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { NetDraw, NetTables } from "@/components/netDraw";
import { ManyMorningsLab } from "@/components/labs/ManyMorningsLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ROAD, ROAD_ROWS, ROAD_WORDS } from "@/lib/roadNet";
import { SAMPLING_PROBLEMS } from "@/content/search/drawingWorlds";

export const metadata = {
  title: "Inference by sampling — Manifold",
  description:
    "When a network is too big to add up, draw from it and count. Prior sampling, rejection and what it wastes, likelihood weighting, Gibbs sampling, how far off an estimate is, and which methods get arbitrarily close. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const METHODS: [string, string, string, string][] = [
  ["Prior sampling", "all draws, equally", "nothing has been seen", "can’t use what you’ve seen"],
  ["Rejection", "draws that fit", "what you’ve seen is common", "throws nearly everything away if it’s rare"],
  ["Likelihood weighting", "all draws, weighted", "what you’ve seen is near the top", "a few draws carry nearly all the weight if it’s far down"],
  ["Gibbs", "all draws, equally", "much has been seen, anywhere", "neighbouring draws are alike, and it can get stuck"],
];

export default function SamplingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Inference by sampling</>}
        intro={<>Your network has become too big to add up. So let a computer live through ten thousand mornings, roll dice for everything that happens, and count: when you were late, how often had it rained?</>}
      />

      <div className="lesson">
        <h2>Live through one morning</h2>
        <p>
          A computer can give you a random number between 0 and 1. Is it below 0.3? That happens with a chance of 0.3. So &ldquo;it rains, if the number is below 0.3&rdquo; is a fair die for the rain. Go through the network with parents first, and roll for each variable, using the row of the table that fits what you&rsquo;ve already rolled.
        </p>
        <NetDraw net={ROAD} rows={ROAD_ROWS} words={ROAD_WORDS} label="Rain and road works lead to the jam, the jam to being late, and rain to wet umbrellas" />
        <NetTables net={ROAD} />
        <p>
          With the numbers 0.62, 0.11, 0.35, 0.81 and 0.15: no rain (0.62 isn&rsquo;t below 0.3). Road works (0.11 is below 0.2). For the jam, the row is &ldquo;no rain, road works&rdquo;, 0.5: a jam. Late? 0.81 isn&rsquo;t below 0.8: on time. And the umbrellas are wet, because 0.15 is below 0.2.
        </p>
        <p>
          That&rsquo;s <strong>prior sampling</strong>. Each morning turns up exactly as often as the network says it should. So to estimate a chance, draw many mornings and take the share.
        </p>

        <h2>How far off is a share?</h2>
        <p>
          If the true chance is <M>p</M> and you draw <M>N</M> times, the share is typically off by its <Link href="/learn/statistical-inference/estimators-and-bias" style={link}>standard error</Link>:
        </p>
        <MathBlock>{r`\sqrt{\frac{p(1 - p)}{N}}.`}</MathBlock>
        <p>
          For <M>{r`p = 0.3`}</M> and 10,000 draws, that&rsquo;s about 0.005. Two things are worth noticing. Halving the error takes <em>four</em> times as many draws. And the number of variables doesn&rsquo;t appear at all. That&rsquo;s why sampling still works when exact methods have given up.
        </p>

        <h2>Throw away what doesn&rsquo;t fit</h2>
        <p>
          Now you know that you&rsquo;re late. The simplest idea: draw mornings as before, delete all on which you were on time, and take the share of rain among the rest. That&rsquo;s <strong>rejection sampling</strong>. It&rsquo;s correct, and it&rsquo;s wasteful. The share of draws that survive is the chance of what you&rsquo;ve seen:
        </p>
        <MathBlock>{r`\text{kept} \approx N \cdot P(\text{seen}).`}</MathBlock>
        <p>You&rsquo;re late on 31% of mornings, so you lose about two thirds. But with ten facts that each hold half of the time, only one draw in a thousand survives. And the error depends on the draws you <em>kept</em>.</p>

        <h2>Keep all, but weigh them</h2>
        <p>
          Don&rsquo;t roll for what you&rsquo;ve seen. Just set it, and roll for the others. Then every morning fits. But they don&rsquo;t all deserve the same trust. A morning without a jam on which you&rsquo;re late is a strange one. So give each morning a <strong>weight</strong>: the chance that what you&rsquo;ve seen would have come up, given its parents on
          that morning.
        </p>
        <MathBlock>{r`w = \prod_{\text{seen } e} P(e \mid \text{its parents on this morning}), \qquad P(R \mid \text{seen}) \approx \frac{\text{weight of the mornings with rain}}{\text{weight of all mornings}}.`}</MathBlock>
        <p>
          Here a morning with a jam weighs 0.8, and one without 0.1. This is <strong>likelihood weighting</strong>. Its weak spot: the things <em>above</em> what you&rsquo;ve seen are rolled without looking at it. If the seen facts lie far down, most mornings get tiny weights, and a few decide everything. How many draws are they really worth? A common measure is
        </p>
        <MathBlock>{r`\frac{\left(\sum w\right)^2}{\sum w^2}.`}</MathBlock>
        <p>With equal weights, that&rsquo;s the number of draws. If one weight dwarfs all others, it&rsquo;s close to 1.</p>

        <h2>Walk from one morning to the next</h2>
        <p>
          The last idea never starts afresh. Begin with any morning that fits what you&rsquo;ve seen. Then, again and again: pick one variable you haven&rsquo;t seen, forget its value, and roll for it, <em>given everything else</em> as it stands. That&rsquo;s <strong>Gibbs sampling</strong>. It belongs to a larger family, <strong>Markov chain Monte Carlo</strong> (MCMC for short): drawing samples by a walk on which each step depends only on where you are now.
        </p>
        <p>
          The roll is easy, because only the <Link href="/learn/search-and-reasoning/independence-from-a-graph" style={link}>Markov blanket</Link> matters. For each value, multiply its own table entry by those of its children:
        </p>
        <MathBlock>{r`P(v \mid \text{all others}) \;\propto\; P(v \mid \text{parents}) \cdot \prod_{\text{children } c} P(c \mid \text{parents of } c).`}</MathBlock>
        <p>
          Say there&rsquo;s a jam and road works, and the umbrellas are dry. The weight for rain is <M>{r`0.3 \cdot 0.9 \cdot 0.1 = 0.027`}</M>, and for no rain <M>{r`0.7 \cdot 0.5 \cdot 0.8 = 0.28`}</M>. So roll for rain with a chance of <M>{r`\tfrac{0.027}{0.307} \approx 0.088`}</M>.
        </p>
        <p>
          Count the share of rain over the whole walk. The first steps still remember where you started, so they&rsquo;re often left out. That&rsquo;s called burn-in. And since each morning differs from the last in one thing at most, a thousand steps usually tell you less than a thousand separate draws.
        </p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>You&rsquo;re late, the umbrellas are dry, and there are road works. That happens on 5.5% of mornings. After 100 draws, which of the three methods will jump about the most?</>}
          options={["Throwing away what doesn’t fit", "Weighing every morning", "Walking from one to the next", "All three about the same"]}
          nudge="Locked in. Choose the third case in the lab, and change the random numbers a few times."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Start with &ldquo;late, dry, road works&rdquo; and 100 draws. Press &ldquo;Other random numbers&rdquo; five times, and watch how each line ends. Then go up to 5,000 draws. Who has arrived at the dashed line, and who was there first? At last, do the same with &ldquo;you&rsquo;re late&rdquo;.</>}
          insight={<>All three close in on the exact answer. They differ in how much each draw is worth. In the rare case, throwing away has only five or six mornings to work with after 100 draws, and its line jumps with each of them. If you&rsquo;re just late, that&rsquo;s common, and throwing away loses little. Now the <em>walk</em> does worst, because each of its steps
            changes only one thing. No method is the best everywhere.</>}
        >
          <ManyMorningsLab />
        </LabFrame>

        <h2>Which one, and can you trust it?</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 560 }}>
            <thead><tr>{["method", "what gets counted", "good if", "weak spot"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{METHODS.map((m) => <tr key={m[0]}>{m.map((c, i) => <td key={i} style={{ ...cell, fontWeight: i === 0 ? 650 : undefined }}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>
          All four are <strong>consistent</strong>: with more and more draws, the estimate gets as close to the true chance as you like. For Gibbs, that needs one condition. The walk must be able to reach every morning that&rsquo;s possible. If some chances are 0 or 1, it may not. Suppose you&rsquo;ve seen that <em>exactly one</em> of two switches is on.
          Changing one switch alone is impossible then, and so the walk never moves.
        </p>
        <p>
          All four are also <strong>approximate</strong>. Adding up all rows and <Link href="/learn/search-and-reasoning/variable-elimination" style={link}>variable elimination</Link> are exact.
        </p>

        <Callout color={ORCHID} title="An estimate without its error is half an answer">
          <p style={{ marginBottom: 0 }}>
            &ldquo;I drew 100,000 samples&rdquo; says little. If you threw 99,900 of them away, you have 100. Say how many draws counted, or what they were worth, and work out the standard error from that. And if you walk, start twice from different places. If the two walks disagree, at least one of them hasn&rsquo;t arrived.
          </p>
        </Callout>

        <p>
          You’re late. What’s the chance that it rains? The exact answer is 0.5488. The program estimates it in the three ways from this page, each with 20,000 draws.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeDraw} />
        <CodeOutput>{outDraw}</CodeOutput>
        <p>
          All three get the same 20,000 draws. The last line shows what happens to the first method when three facts have been seen instead of one.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="1, 0, 0, 1, 0, 0.00096"
          title="From five random numbers to a morning"
          technique="parents first, and always the row that fits"
          given={<>The random numbers for <M>R</M>, <M>W</M>, <M>J</M>, <M>L</M> and <M>U</M> are 0.24, 0.55, 0.71, 0.04 and 0.93. Which morning comes out? Write 1 for yes and 0 for no. And how likely is it that a draw gives exactly this morning?</>}
          read={<>Five rolls, one for each variable. &ldquo;Yes&rdquo; if the number is below the chance in the table.</>}
          plan={<>Go through them in order, and note which row of the table counts.</>}
          parts={[
            {
              title: <>Which morning?</>,
              steps: [
                { do: <>Go through the variables in order. The answer is yes if the random number is below the chance in the table.</>, math: r`\begin{aligned}R:&\quad 0.24 < 0.3 \quad\text{yes, rain}\\ W:&\quad 0.55 < 0.2 \quad\text{no road works}\\ J:&\quad 0.71 < 0.6 \quad\text{no jam (the row with rain and no road works)}\\ L:&\quad 0.04 < 0.1 \quad\text{yes, late (the row without a jam)}\\ U:&\quad 0.93 < 0.9 \quad\text{no, dry (the row with rain)}\end{aligned}` },
              ],
              so: <>1, 0, 0, 1, 0</>,
            },
            {
              title: <>How likely is it?</>,
              steps: [
                { do: <>Multiply the chances of what happened. For a no, that’s 1 minus the number in the table.</>, math: r`0.3 \cdot 0.8 \cdot 0.4 \cdot 0.1 \cdot 0.1 = 0.00096` },
              ],
              so: <>0.00096, about one morning in a thousand</>,
            },
          ]}
          answer={<>Rain, no road works, no jam, late, dry umbrellas: 1, 0, 0, 1, 0. That&rsquo;s about one morning in a thousand.</>}
          check={<>It&rsquo;s the same product as in the joint table of the network. That&rsquo;s the reason why counting draws works.</>}
          trap={<>Rolling for <M>J</M> before you know <M>R</M> and <M>W</M>. You wouldn&rsquo;t know which row to use.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="400, 0.025, 62500"
          title="How many draws do you need?"
          technique="count what's kept, not what's drawn"
          given={<>What you&rsquo;ve seen happens on 4% of mornings. You draw 10,000 and throw away what doesn&rsquo;t fit. How many are left, on average? If the chance you&rsquo;re after is about one half, what&rsquo;s the standard error? And how many draws do you need in total for a standard error of 0.01?</>}
          read={<>The error formula needs the number of <em>kept</em> draws.</>}
          plan={<>First the kept ones. Then the formula forwards, and once backwards.</>}
          parts={[
            {
              title: <>What’s left</>,
              steps: [
                { do: <>Only 4% of the draws fit what you’ve seen.</>, math: r`10\,000 \cdot 0.04 = 400` },
              ],
              so: <>400</>,
            },
            {
              title: <>The standard error</>,
              steps: [
                { do: <>Use the number of draws that were <em>kept</em>.</>, math: r`\sqrt{\frac{p(1 - p)}{n}} = \sqrt{\frac{0.5 \cdot 0.5}{400}} = \frac{0.5}{20} = 0.025` },
              ],
              so: <>0.025</>,
            },
            {
              title: <>Draws for an error of 0.01</>,
              steps: [
                { do: <>Turn the formula round to find <M>{r`n`}</M>.</>, math: r`n = \frac{p(1 - p)}{0.01^2} = \frac{0.25}{0.0001} = 2500` },
                { do: <>That’s how many you have to keep. Only 4% are kept, so you need</>, math: r`\frac{2500}{0.04} = 62\,500` },
              ],
              so: <>62,500</>,
            },
          ]}
          answer={<>400, 0.025 and 62,500.</>}
          check={<>The error is to shrink by 2.5, so the draws must grow by <M>{r`2.5^2 = 6.25`}</M>. And <M>{r`6.25 \cdot 10{,}000 = 62{,}500`}</M>.</>}
          trap={<>Putting 10,000 into the formula. You&rsquo;d claim an error of 0.005, five times too small.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="0.64, 1/6, 3/4"
          title="Five mornings on the scales"
          technique="weigh each one, then divide two sums"
          given={<>
            You&rsquo;re late, and the umbrellas are dry. Five draws with likelihood weighting gave these values. What does the third one weigh? What do the five say about the chance of rain, and of road works?
            <div style={{ overflowX: "auto" }}><MathBlock>{r`\begin{array}{c|ccc} \text{draw} & R & W & J \\ \hline 1 & \text{no} & \text{no} & \text{no} \\ 2 & \text{yes} & \text{no} & \text{yes} \\ 3 & \text{no} & \text{yes} & \text{yes} \\ 4 & \text{no} & \text{no} & \text{no} \\ 5 & \text{yes} & \text{yes} & \text{yes} \end{array}`}</MathBlock></div>
          </>}
          read={<><M>L</M> and <M>U</M> are seen, so they aren&rsquo;t rolled. They only make the weight.</>}
          plan={<>For each draw: &ldquo;late given <M>J</M>&rdquo; times &ldquo;dry given <M>R</M>&rdquo;.</>}
          parts={[
            {
              title: <>The weight of the third draw</>,
              steps: [
                { do: <>You’ve seen “late” and “dry”. Each draw weighs as much as these two would be likely on that morning.</> },
                { do: <>In the third draw there’s a jam, so late has the chance 0.8. There’s no rain, so dry has <M>{r`1 - 0.2 = 0.8`}</M>.</>, math: r`0.8 \cdot 0.8 = 0.64` },
              ],
              so: <>0.64</>,
            },
            {
              title: <>The other weights</>,
              steps: [
                { do: <>Draws 1 and 4 have no jam (late: 0.1) and no rain (dry: 0.8).</>, math: r`0.1 \cdot 0.8 = 0.08` },
                { do: <>Draws 2 and 5 have a jam (late: 0.8) and rain (dry: 0.1).</>, math: r`0.8 \cdot 0.1 = 0.08` },
                { do: <>Add all five.</>, math: r`0.08 + 0.08 + 0.64 + 0.08 + 0.08 = 0.96` },
              ],
            },
            {
              title: <>Rain and road works</>,
              steps: [
                { do: <>It rains in draws 2 and 5. Take their weight, divided by the whole weight.</>, math: r`\frac{0.08 + 0.08}{0.96} = \frac16` },
                { do: <>There are road works in draws 3 and 5.</>, math: r`\frac{0.64 + 0.08}{0.96} = \frac34` },
              ],
              so: <>About 17% for rain, and 75% for road works</>,
            },
          ]}
          answer={<>0.64, about 17% for rain and 75% for road works.</>}
          check={<>The exact chances are 13% and 43%. Five draws are few, and one of them carries two thirds of the weight. Together they&rsquo;re worth only <M>{r`0.96^2 / (0.64^2 + 4 \cdot 0.08^2) \approx 2.1`}</M> draws.</>}
          trap={<>Counting mornings: 2 of 5 with rain would be 40%. That ignores what you&rsquo;ve seen.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="9/13, 324/325"
          title="Cleaning a noisy picture"
          technique="only the neighbours matter"
          given={<>
            In a black and white picture, some dots have been flipped. A model for the clean picture gives a weight to each version: times 3 for each pair of neighbouring dots with the same colour, and times 4 for each dot that agrees with the noisy picture. One dot has four neighbours: three black, one white. Its noisy version is white. With which chance does a
            Gibbs step make it black? And if all four neighbours are black, and the noisy version too?
          </>}
          read={<>One variable is rolled again, all others stay. Everything in the weight that doesn&rsquo;t involve this dot is the same for both colours, and cancels.</>}
          plan={<>Work out the weight for black and for white, from the four neighbours and the noisy dot.</>}
          parts={[
            {
              title: <>Three black neighbours, one white, and noisy white</>,
              steps: [
                { do: <>Give each colour its weight. A factor 3 for every neighbour with the same colour, and a factor 4 if it agrees with the noisy picture.</> },
                { do: <><strong>Black</strong> agrees with three neighbours, and not with the noisy picture.</>, math: r`3 \cdot 3 \cdot 3 = 27` },
                { do: <><strong>White</strong> agrees with one neighbour, and with the noisy picture.</>, math: r`3 \cdot 4 = 12` },
                { do: <>The chance of black is its share of the two.</>, math: r`\frac{27}{27 + 12} = \frac{27}{39} = \frac{9}{13}` },
              ],
              so: <><M>{r`\tfrac{9}{13} \approx 0.69`}</M></>,
            },
            {
              title: <>Everything black</>,
              steps: [
                { do: <>Black agrees with all four neighbours and the noisy picture.</>, math: r`3^4 \cdot 4 = 324` },
                { do: <>White agrees with nobody, so no factor is left.</>, math: r`1` },
                { do: <>Again the share.</>, math: r`\frac{324}{324 + 1} = \frac{324}{325}` },
              ],
              so: <><M>{r`\tfrac{324}{325} \approx 0.997`}</M></>,
            },
          ]}
          answer={<>9/13 and 324/325.</>}
          check={<>The neighbours outvote the noisy dot, three to one. With a factor of 10 instead of 4 for agreeing with the noisy version, white would win.</>}
          trap={<>Trying to work out the weight of the whole picture. It has millions of factors, and all but five cancel.</>}
        />

        <Proof title="the weights are right, and the walk stays where it should" color={ORCHID}>
          <p>
            Write <M>z</M> for the values of all unseen variables and <M>e</M> for what&rsquo;s been seen. The joint chance is a product over all tables. Split it into the unseen variables and the seen ones:
          </p>
          <MathBlock>{r`P(z, e) = \underbrace{\prod_{\text{unseen } v} P(v \mid \text{parents})}_{q(z)} \cdot \underbrace{\prod_{\text{seen } e_i} P(e_i \mid \text{parents})}_{w(z)}.`}</MathBlock>
          <p>
            <strong>Weights.</strong> Likelihood weighting rolls exactly the unseen variables, so it draws <M>z</M> with chance <M>{r`q(z)`}</M> and gives it the weight <M>{r`w(z)`}</M>. The mean weight over many draws comes close to <M>{r`\sum_z q(z)\,w(z) = \sum_z P(z, e) = P(e)`}</M>. If you only add the weights of draws with rain, you get{" "}
            <M>{r`P(R, e)`}</M> in the same way. The quotient comes close to <M>{r`P(R \mid e)`}</M>.
          </p>
          <p>
            Rejection is the crude version of this: draw the seen variables too, and give the weight 1 if they fit and 0 if they don&rsquo;t.
          </p>
          <p>
            <strong>Walk.</strong> Suppose that the current morning is a fair draw from <M>{r`\pi(z) = P(z \mid e)`}</M>. Now a Gibbs step forgets the variable <M>v</M> and keeps the rest, <M>u</M>. The chance of being at <M>u</M> is <M>{r`\pi(u)`}</M>, whatever <M>v</M> was. The new value is rolled from <M>{r`\pi(v' \mid u)`}</M>. So the new morning has the chance
          </p>
          <MathBlock>{r`\pi(u) \cdot \pi(v' \mid u) = \pi(v', u).`}</MathBlock>
          <p>
            It&rsquo;s a fair draw again. Once the walk has the right distribution, it keeps it. And does it get there? If every morning can be reached from every other in a number of steps, two walks from different places can&rsquo;t keep avoiding each other. In each round, there&rsquo;s a certain chance that they meet, and if they use the same random numbers from then
            on, they stay together. One of them may have started with a fair draw from <M>{r`\pi`}</M>. So the other one ends up there too, wherever it began.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Counting what a draw is worth. Most questions about sampling are two short steps: how many draws count, and how the error shrinks with their square root.</p>
        <Practice accent={ORCHID} problems={SAMPLING_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/variable-elimination", label: "Variable elimination" }}
          next={{ href: "/learn/search-and-reasoning/mixed-search-and-logic", label: "Mixed set: search, logic & uncertainty" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: learning from played-out games works the same way. <Link href="/learn/learning/importance-sampling" style={link}>Importance sampling</Link> weighs games that were played with a different plan, just as you weighed mornings here.
        </p>
      </div>
    </article>
  );
}

const codeDraw = `import random

def chance(v, day):
    "the network: how likely is it that v is 1, given its parents?"
    if v == "R":
        return 0.3
    if v == "W":
        return 0.2
    if v == "J":
        if day["R"] and day["W"]:
            return 0.9
        if day["R"]:
            return 0.6
        if day["W"]:
            return 0.5
        return 0.05
    if v == "L":
        return 0.8 if day["J"] else 0.1
    if v == "U":
        return 0.9 if day["R"] else 0.2

def draw(seen):
    "one morning. What's been seen is set, and its chance goes into the weight"
    day = {}
    weight = 1
    for v in ["R", "W", "J", "L", "U"]:           # parents come first
        p = chance(v, day)
        if v in seen:
            day[v] = seen[v]
            weight = weight * (p if seen[v] == 1 else 1 - p)
        else:
            day[v] = 1 if random.random() < p else 0
    return day, weight

def throw_away(seen, n):
    "draw freely, and keep only the mornings that fit"
    kept = 0
    rain = 0
    for i in range(n):
        day, weight = draw({})
        if all(day[v] == seen[v] for v in seen):
            kept = kept + 1
            rain = rain + day["R"]
    return rain / kept, kept

def weigh(seen, n):
    "every morning fits, and counts by its weight"
    total = 0
    rain = 0
    squares = 0
    for i in range(n):
        day, weight = draw(seen)
        total = total + weight
        squares = squares + weight**2
        rain = rain + weight * day["R"]
    return rain / total, total**2 / squares       # and what the draws were worth

def walk(seen, n):
    "start anywhere, and draw one variable again at every step"
    day, weight = draw(seen)
    free = [v for v in ["R", "W", "J", "L", "U"] if v not in seen]
    rain = 0
    for step in range(n):
        v = free[step % len(free)]
        how_likely = {}
        for value in [1, 0]:                  # how likely is the day with each value?
            day[v] = value
            product = 1
            for x in day:
                p = chance(x, day)
                product = product * (p if day[x] == 1 else 1 - p)
            how_likely[value] = product
        share = how_likely[1] / (how_likely[1] + how_likely[0])
        day[v] = 1 if random.random() < share else 0
        rain = rain + day["R"]
    return rain / n

random.seed(4)
late = {"L": 1}
share, kept = throw_away(late, 20000)
print("throw away:", round(share, 3), "from", kept, "mornings")
share, worth = weigh(late, 20000)
print("weigh:     ", round(share, 3), "worth", round(worth), "mornings")
print("walk:      ", round(walk(late, 20000), 3))

share, kept = throw_away({"L": 1, "U": 0, "W": 1}, 20000)
print("late, dry, road works: throwing away keeps", kept, "of 20000")`;

const outDraw = `throw away: 0.557 from 6122 mornings
weigh:      0.544 worth 9567 mornings
walk:       0.545
late, dry, road works: throwing away keeps 1096 of 20000`;
