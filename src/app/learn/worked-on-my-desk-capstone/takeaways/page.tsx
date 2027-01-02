import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";
import { DESK_RULES } from "@/lib/deskRules";
import { asset } from "@/lib/asset";

export const metadata = {
  title: "What to take with you — Manifold",
  description:
    "The whole story in one table, from 20% on the first morning to 98% on new writers, the 23 rules of the playbook, a checklist for your own first day, honest limits, and a notebook that runs from start to finish.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.ladder as unknown as Record<string, { mean: number }>;
const H_ = facts.hands as unknown as Record<string, { all: number }>;
const Q = facts.repair as unknown as Record<string, { office: { mean: number } }>;
const C = facts.codes as unknown as Record<string, { "by certainty": [number, number, number, number | null][] }>;

export default function DeskTakeawaysPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Somewhere else"]}
        title={<>What to take with you</>}
        intro={<>A network that was right all along. A day full of phone calls. And 23 rules, each of which cost somebody a morning.</>}
      />

      <div className="lesson">
        <Letter act={6} page={24}>What will you do differently tomorrow?</Letter>
        <h2>The day in one table</h2>
        <Facts
          head={["What was done", "Digits right in the office", "Weights changed?"]}
          nums={[1]}
          rows={[
            ["the first morning: squeeze the whole field", share(F["the whole canvas"].mean), "no"],
            ["crop, but stretch", share(F["cropped and stretched"].mean), "no"],
            ["crop, keep the shape, centre", share(F["cropped, shape kept"].mean), "no"],
            ["match the thickness of the strokes", share(F["and the ink matched"].mean), "no"],
            ["bend the training digits", share(Q["training digits bent"].office.mean), "yes"],
            ["100 drawings by ten people instead", share(Q["not bent, and 100 drawings"].office.mean), "yes"],
            ["the same, checked on 60 new writers", share(H_.office.all), ""],
          ]}
        />
        <p>
          Two thirds of the way were covered <strong>without touching the network</strong>. The rest came from an hour of collecting. Not a single point came from a larger network, another layer or a cleverer optimiser. And after that, a threshold turned &ldquo;good&rdquo; into &ldquo;usable&rdquo;: from {share(C.office["by certainty"][0][2], 1)} of the letters in the wrong town to {share(C.office["by certainty"][4][2], 1)}.
        </p>

        <h2>The playbook</h2>
        <ol style={{ display: "grid", gap: 11, paddingLeft: 0, listStyle: "none" }}>
          {DESK_RULES.map(([p, text], i) => <li key={p || "start"} style={{ display: "grid", gridTemplateColumns: "2.2em 1fr", gap: 10 }}><b style={{ color: "var(--po-red)", fontVariantNumeric: "tabular-nums" }}>{i + 1}</b><span><Link href={p ? `${R}/${p}` : R} style={{ color: "inherit", textDecoration: "none" }}>{text}</Link></span></li>)}
        </ol>

        <h2>For your own first day</h2>
        <p>If you only remember five things, take these, in this order:</p>
        <ol>
          <li>Ten cases through the real door, <strong>before</strong> the handover.</li>
          <li>Print the last thing before the first weight, next to an example from training.</li>
          <li>One function for the preparation, and everything that was worked out from data gets stored with the model.</li>
          <li>Look at the worst group, not at the mean.</li>
          <li>Two or three numbers of the input, every evening, and a plan for when they leave their band.</li>
        </ol>

        <h2>Where the limits are</h2>
        <ul>
          <li><strong>The pen is simulated.</strong> Some 260 made-up writers, and seven ways of writing the 1, the 4 and the 7. Real people have more ideas. So the 98% apply to my pen. The only real hand in this capstone is <Link href={`${R}/your-own-hand`} style={link}>yours</Link>.</li>
          <li><strong>8 by 8 is tiny.</strong> Today, you&rsquo;d take larger pictures and a <Link href="/learn/convolutional-networks" style={link}>convolutional network</Link>. It would be better on the desk. On the first morning, it would have failed in just the same way.</li>
          <li><strong>The writers of the desk are guessed</strong> from the order of the file. It fits, but nobody has confirmed it.</li>
          <li><strong>One person&rsquo;s costs.</strong> The price of a letter in the wrong town is my assumption. That&rsquo;s why you can change it in the lab.</li>
        </ul>

        <h2>Take it with you</h2>
        <p>
          The notebook contains the whole day, from the desk&rsquo;s digits to the threshold, with the simulated pen and all the steps. It needs nothing but NumPy, SciPy and scikit-learn, and it runs on an ordinary computer in about a minute.
        </p>
        <p><a href={asset("/capstone/worked-on-my-desk-capstone.ipynb")} download style={{ display: "inline-block", background: "var(--cta)", color: "var(--cta-text)", borderRadius: 11, padding: "11px 20px", fontWeight: 600, textDecoration: "none" }}>Download the notebook</a></p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>One last time. Your colleague calls: &ldquo;The model had 95% in the test, and in use it&rsquo;s useless!&rdquo; What&rsquo;s your first sentence?</>,
            options: ["“Then we need more data.”", "“Read me what it gets as its input.”", "“Which network is it?”"],
            answer: 1,
            explain: <>And very often, there&rsquo;s silence at the other end for a moment, then a rustling, and then: &ldquo;Oh.&rdquo;</>,
          }]}
        />

        <Backlinks items={[{ label: "Deep learning in practice", href: "/learn/deep-learning-in-practice" }, { label: "Message routing (capstone)", href: "/learn/message-routing-capstone" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/no-pictures", label: "Far: no pictures at all" }} />
    </article>
  );
}
