import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { EightClustersLab } from "@/components/labs/EightClustersLab";

export const metadata = {
  title: "Stuck on one trick — Manifold",
  description:
    "Mode collapse: the forger makes a few kinds of pictures and forgets the rest. A ring of eight clusters, five settings, ten starts each: how many clusters are reached, why the detective can't see the gap, and what helps.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.ring as unknown as Record<string, { modes: number[]; mean: number; good: number }>;
const SET = ["as strong as each other", "detective learns 5 times as much", "forger learns 5 times as fast", "the formula as it stands", "moving earth, gentle detective"];
const codeChase = `import numpy as np

# Two kinds of pictures, A and B, each half of the real ones.
# The forger makes whatever gets through best right now. The detective catches up, slowly.
says_A, says_B = 0.55, 0.5                                    # how readily the detective says "real"
made = []
for step in range(28):
    share_A = 0.95 if says_A > says_B else 0.05               # all on one card
    made.append("A" if share_A > 0.5 else "B")
    best_A, best_B = 0.5 / (0.5 + share_A), 0.5 / (0.5 + 1 - share_A)      # real : (real + forged)
    says_A += 0.15 * (best_A - says_A)
    says_B += 0.15 * (best_B - says_B)
print("what the forger makes:", " ".join(made))
print(f"over all steps: {made.count('A') / len(made):.0%} A, but at no moment both")`;
const outChase = `what the forger makes: A B A B A B A B A B A B A B A B A B A B A B A B A B A B
over all steps: 50% A, but at no moment both`;

export default function OneTrickPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Core idea"]}
        title={<>Stuck on one trick</>}
        intro={<>The forger has found out that this detective always falls for a certain 7. So it paints that 7. Ten thousand times.</>}
      />

      <div className="lesson">
        <h2>Eight clusters</h2>
        <p>
          The real points lie in eight small heaps, arranged in a ring. That&rsquo;s easy to see and easy to count. A forger is supposed to imitate them. A good one would spread its points over all eight. What do real forgers do?
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>I trained ten forgers in the ordinary way, each from another start. How many of the eight clusters do they reach on average?</>}
          options={["All eight, it’s an easy task", "About seven, and often others are missing", "One or two"]}
          nudge="Locked in. In the lab, watch the first setting with all three starts."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Move the training from 100 to 4,000 steps and watch the orange points wander. Then compare the five settings. Which one reaches the most clusters, and does it do so with every start? Do single points ever lie <em>between</em> the clusters?</>}
          insight={<>With equally strong players, there&rsquo;s often one missing at the end, and which one is a matter of luck. If the forger learns too fast, it falls apart: it reaches eight clusters, a little later four, then six. A few points nearly always lie in between, because the forger bends one round cloud into eight heaps, and the seams remain.</>}
        >
          <EightClustersLab />
        </LabFrame>

        <Facts
          head={["Setting, ten starts each", "Clusters reached, on average", "Points that lie in a cluster"]}
          nums={[1, 2]}
          rows={SET.map((k) => [k, `${Q[k].mean.toFixed(1)} of 8`, share(Q[k].good)])}
        />
        <p>
          Only four of ten ordinary runs reached all eight clusters, and one stopped at three. If you make either player five times as fast, it&rsquo;s about five on average, and with a fast forger anything between none and eight. Moving earth reaches all of them every time.
        </p>
        <p>
          And a surprise: so does the formula as it stands, the one that everybody advises against because the forger hears so little at the beginning. On this easy ring, being slow at first does no harm. Watch it in the lab: after 300 steps it has reached next to nothing, and at the end it has all eight with every start. Take it as a warning against rules of thumb, mine included.
        </p>

        <h2>Why the detective doesn&rsquo;t notice</h2>
        <p>
          It gets one picture at a time and asks: could this be real? The seven is flawless, so yes. That the other nine digits never turn up can&rsquo;t be seen in a single picture. For that, it would have to look at a whole pile.
        </p>
        <p>
          In time, it does learn to distrust this seven, because it&rsquo;s too frequent among the forgeries. Then the forger moves on to the next trick, say a 1. The detective catches up, and so on. They run in circles:
        </p>
        <CodeBlock setup={""} fromScratch={codeChase} />
        <CodeOutput>{outChase}</CodeOutput>
        <p>Over the whole time, both kinds come up about equally often. But at no moment does the forger make both. If you stop the training somewhere, you have a forger for only one kind, and which one is a matter of luck.</p>

        <h2>What helps</h2>
        <Facts
          head={["Remedy", "Idea"]}
          rows={[
            ["show the detective whole piles", "it gets a number that says how much the pictures in a pile differ. Too similar? Suspicious"],
            [<Link key="a" href={`${R}/moving-earth`} style={link}>measure the earth to carry</Link>, "a missing heap is expensive, because earth must be carried there from far away"],
            ["mix in old forgeries", "so the detective doesn’t forget the old tricks"],
            [<Link key="b" href={`${R}/on-request`} style={link}>order a kind</Link>, "who’s told to paint a 3 can’t always paint a 7"],
            ["a mean of the forger’s weights", "smooths out the running in circles"],
          ]}
        />
        <p>And you have to <strong>look for it</strong>. Ten beautiful pictures on a page show nothing. Look at two hundred, count the kinds, compare with the real ones.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>A GAN is to make faces. Every single one looks real. How would you test for mode collapse?</>,
            options: ["Look at the detective’s loss", "Make 1,000, and compare age, glasses, skin colour, hair with the real ones, and look for near duplicates", "Make sharper pictures"],
            answer: 1,
            explain: <>Quality and variety are two different things, and single pictures only show the first. If 20% of the real faces wear glasses and 1% of the made-up ones do, something has been forgotten.</>,
          }]}
        />

        <Backlinks items={[{ label: "What the forger is really minimising", href: `${R}/what-the-forger-minimises` }, { label: "k-means and its starts", href: "/learn/k-means" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/too-good", label: "When the detective is too good" }} next={{ href: "/learn/gans/moving-earth", label: "Moving earth instead (Wasserstein)" }} />
    </article>
  );
}
