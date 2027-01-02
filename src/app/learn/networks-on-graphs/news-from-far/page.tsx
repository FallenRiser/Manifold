import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/graphFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BottleneckLab } from "@/components/labs/BottleneckLab";

export const metadata = {
  title: "News from far away — Manifold",
  description:
    "Oversquashing: exponentially many messages have to fit through a few nodes of fixed size. A tree task measured from 1 to 5 steps, how it differs from oversmoothing, and four ways to build detours.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type F_ = { mean: number; starts: number[]; guessing: number; leaves: number };
const Q = facts.far as unknown as Record<string, F_>;

export default function NewsFromFarPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>News from far away</>}
        intro={<>Forty relatives tell two aunts what they want for their birthday, and the aunts tell you. How much of it reaches you?</>}
      />

      <div className="lesson">
        <h2>Too much for the narrow place</h2>
        <p>
          To hear from far away, you need many rounds. But the further you look, the more people there are who have something to say. In a tree in which everybody has two children, there are 2 after one step, 32 after five. All of their news has to pass through the few nodes right next to you, and those have only a fixed number of places in their state. So they have to <strong>squash</strong>. That&rsquo;s called <em>oversquashing</em>.
        </p>

        <h2>A task for testing it</h2>
        <p>
          Each leaf at the bottom of a tree holds a letter and a number. The root is asked for one letter: which number belongs to K? The leaves don&rsquo;t know which letter is wanted. So the nodes in between have to pass on <em>everything</em>, just to be safe. Each state has 32 numbers.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>With 4 leaves, two steps away, the network gets practically everything right. How does it look with 32 leaves, five steps away, trained for just as long?</>}
          options={["Still nearly everything right", "Somewhat worse, about 80%", "It collapses to nearly guessing"]}
          nudge="Locked in. Move the slider in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Go from one step to five and watch the two orange nodes. How many leaves&rsquo; news does each of them have to carry? When do the right answers begin to fall?</>}
          insight={<>Each of the two orange nodes carries half the leaves&rsquo; news: 1, 2, 4, 8, then 16. Up to 4 leaves, every answer is right. With 8, it&rsquo;s suddenly only {share(Q["3"].mean, 1)}, with 16, {share(Q["4"].mean, 1)}, and with 32, {share(Q["5"].mean, 1)}, which is exactly guessing. It doesn&rsquo;t fade slowly. It breaks between 4 leaves and 8, and the three starts agree to within a point.</>}
        >
          <BottleneckLab />
        </LabFrame>

        <Facts
          head={["Steps to the news", "Leaves", "Right", "By guessing"]}
          nums={[1, 2, 3]}
          rows={Object.entries(Q).map(([k, v]) => [k, String(v.leaves), share(v.mean), share(v.guessing)])}
        />
        <p>
          The cliff is the point. With the same 32 numbers in each state, two leaves&rsquo; news fits through each orange node, and four leaves&rsquo; doesn&rsquo;t. More steps cost nothing in themselves. What hurts is that each step doubles what has to squeeze through the same narrow place. The usual remedies all widen that place or go round it: larger states, extra links that let far nodes talk directly, a <em>virtual node</em> joined to everybody, or attention over the whole graph, as in graph transformers.
        </p>

        <h2>Not the same as porridge</h2>
        <Facts
          head={["", "Everyone ends up the same", "News from far away"]}
          rows={[["what happens", "states become alike", "states are too small for all the news"], ["when", "many rounds, even if nothing far away matters", "when something far away matters"], ["you notice", "worse with more layers", "can’t even learn the training data"], ["what helps", "shortcuts through the layers", "shortcuts through the graph"]]}
        />

        <h2>Building detours</h2>
        <ul>
          <li><strong>One node that knows everybody.</strong> Add a node that&rsquo;s connected with all the others. Then nobody is more than two steps away from anybody. It&rsquo;s a narrow place itself, though.</li>
          <li><strong>New edges.</strong> Link nodes that are far apart, or place additional edges exactly where it&rsquo;s narrow.</li>
          <li><strong>Everybody looks at everybody.</strong> A <Link href="/learn/attention-and-transformers" style={link}>transformer</Link> on the nodes, and the graph only comes in as a hint: how many steps are we apart? That&rsquo;s strong for molecules and too expensive for millions of nodes.</li>
          <li><strong>Larger states.</strong> The simplest thing, but the news doubles with each step and the state doesn&rsquo;t.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You know this trouble from somewhere else on this site. Where?</>,
            options: ["From pooling in pictures", "From translating with a recurrent network, where a whole sentence had to fit into a single vector", "From k-means"],
            answer: 1,
            explain: <>It&rsquo;s the <Link href="/learn/recurrent-networks/one-vector" style={link}>squeeze</Link>. There, too, the remedy was a direct look at everything, instead of a chain of retellings.</>,
          }]}
        />

        <Backlinks items={[{ label: "One vector for a whole sentence", href: "/learn/recurrent-networks/one-vector" }, { label: "Fading gradients", href: "/learn/optimisation/fading-gradients" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/all-the-same", label: "Everyone ends up the same" }} next={{ href: "/learn/networks-on-graphs/look-alikes", label: "Graphs it can't tell apart" }} />
    </article>
  );
}
