import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SeenTestLab } from "@/components/labs/SeenTestLab";

export const metadata = {
  title: "Tests it has already seen — Manifold",
  description:
    "Contamination: what happens to a test score if the test was in the training text once, five or twenty times, measured on a small model of our own. How to notice it, and how to build a test that stays honest.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const H = facts.heart as unknown as { seen: Record<string, Record<string, number>> };
const KS = ["0", "1", "5", "20"];
const codeOverlap = `def runs(text, n=5):
    "all groups of n words in a row"
    w = text.lower().split()
    return {" ".join(w[i:i + n]) for i in range(len(w) - n + 1)}

training = ("forum post: does anybody know this one? a farmer has 17 sheep and all but 9 run away how many are left "
            "the answer is 9 of course because all but 9 means that 9 stay")
test = {"sheep": "A farmer has 17 sheep and all but 9 run away how many are left",
        "sheep, reworded": "Of the 17 sheep a farmer owns only 9 stay behind so how many does he still have",
        "candles": "Ten candles are burning and three are blown out how many are left in the end"}

known = runs(training)
for name, question in test.items():
    mine = runs(question)
    hit = len(mine & known) / len(mine)
    print(f"{name:16} {hit:4.0%} of its five-word runs are in the training text", "<- throw it out" if hit > 0.3 else "")`;
const outOverlap = `sheep            100% of its five-word runs are in the training text <- throw it out
sheep, reworded    0% of its five-word runs are in the training text 
candles            0% of its five-word runs are in the training text `;

export default function AlreadySeenPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Tests it has already seen</>}
        intro={<>The new model solves 92% of the test. Sensational. Then somebody finds the test in the training text, with the solutions.</>}
      />

      <div className="lesson">
        <h2>How a test gets into the training</h2>
        <p>
          Nobody has to cheat. Famous tests stand on the internet, with solutions, in papers, in forums, in lessons like this one. The training text comes from the internet. So they get in. The model then doesn&rsquo;t have to solve the task any more, it only has to <em>remember</em>. This is called <strong>contamination</strong>, and it&rsquo;s the oldest rule of all, broken on a grand scale: <Link href="/learn/model-selection/train-validation-test" style={link}>never test on training data</Link>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>I slipped the test text into the training text of my small model: once, five times, twenty times, among a million other letters. How much does it take until the result is clearly too good?</>}
          options={["Once is enough", "About five times", "About twenty times"]}
          nudge="Locked in. The lab has a second, fresh test next to it."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Move the slider from &ldquo;never&rdquo; to twenty. Watch the upper bar, which you&rsquo;d publish, and the lower one, which tells the truth. From where on would you become suspicious?</>}
          insight={<>Once makes no difference: {H.seen["1"]["the test it has seen"].toFixed(2)} against {H.seen["1"]["a fresh one"].toFixed(2)}. Even when neither test was in there, they differ by 0.02. Five times, and the test it has seen is {(H.seen["5"]["a fresh one"] - H.seen["5"]["the test it has seen"]).toFixed(2)} bits cheaper than the fresh one. Twenty times, {(H.seen["20"]["a fresh one"] - H.seen["20"]["the test it has seen"]).toFixed(2)}. The fresh test doesn&rsquo;t get better at all, so the model hasn&rsquo;t improved. It has learned that one text.</>}
        >
          <SeenTestLab />
        </LabFrame>

        <Facts
          head={["The test was in there", "never", "once", "5 times", "20 times"]}
          nums={[1, 2, 3, 4]}
          rows={[["bits for each letter, the test it has seen", ...KS.map((k) => H.seen[k]["the test it has seen"].toFixed(2))], ["bits for each letter, a fresh one", ...KS.map((k) => H.seen[k]["a fresh one"].toFixed(2))]]}
        />
        <p>
          So the upper bar alone would tell a success story, from {H.seen["0"]["the test it has seen"].toFixed(2)} down to {H.seen["20"]["the test it has seen"].toFixed(2)} bits. Only the fresh test shows that nothing was learned. Large models read far more, and they have more room to remember, so for them a test that stands on the internet a few times may be enough. Nobody can check everything they read. That&rsquo;s why serious comparisons keep a test that has never been published.
        </p>

        <h2>How do you notice?</h2>
        <CodeBlock setup={""} fromScratch={codeOverlap} />
        <CodeOutput>{outOverlap}</CodeOutput>
        <p>
          The usual search looks for word sequences that turn up in both. It finds copies. The second question is the same puzzle in other words, and it slips through. So people also use other signs:
        </p>
        <Facts
          head={["Sign", "Test"]}
          rows={[
            ["it knows the task by heart", "give it the first half of a question. Does it finish it word for word?"],
            ["it knows the task, not the way", "change the numbers. A model that calculates doesn’t mind"],
            ["it’s better at old tasks", "compare tasks from before and after the end of its training text"],
            ["it answers without the question", "show it only the choices A to D. Is it still right far more often than one in four?"],
          ]}
        />

        <h2>A test that stays honest</h2>
        <ol>
          <li><strong>Your own.</strong> A hundred tasks from your real work, with the right answers. That&rsquo;s a day&rsquo;s work and worth more than all the league tables together.</li>
          <li><strong>Under lock and key.</strong> Not on the web, and not typed into services that learn from inputs.</li>
          <li><strong>Always fresh.</strong> Add new tasks regularly, and compare old and new.</li>
          <li><strong>With things that vary.</strong> Names and numbers from a random generator, so that there are infinitely many versions.</li>
        </ol>
        <p>
          And even without any contamination, a famous test wears out. If a thousand teams try things out on it for years and keep what helps, they adapt to <em>this test</em>. That&rsquo;s the <Link href="/learn/model-selection/the-selection-trap" style={link}>selection trap</Link>, with the whole world taking part.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Model X solves 90% of a well-known test. With the numbers changed, it&rsquo;s 65%. Model Y gets 75% and 74%. Which one do you take?</>,
            options: ["X, 90 is more than 75", "Y, it can really do it", "It doesn’t matter"],
            answer: 1,
            explain: <>Your tasks will have other numbers than the test. There, X gets 65% and Y 74%. The 90% is partly memory.</>,
          }]}
        />

        <Backlinks items={[{ label: "The many faces of leakage", href: "/learn/data-workflow/the-many-faces-of-leakage" }, { label: "Training, validation, test", href: "/learn/model-selection/train-validation-test" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/many-readers", label: "Many readers at once" }} next={{ href: "/learn/large-language-models/confident-and-wrong", label: "Confident and wrong" }} />
    </article>
  );
}
