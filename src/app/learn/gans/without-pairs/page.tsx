import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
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
import { TwoWorldsLab } from "@/components/labs/TwoWorldsLab";

export const metadata = {
  title: "From horse to zebra — Manifold",
  description:
    "Translating between two kinds of pictures without a single pair: two forgers, two detectives, and the condition that there and back again leads home. Tried out on clusters, with the surprising part the condition doesn't secure.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const T = facts.pairs as unknown as Record<string, { "looks right": number; "comes back to within": number; "clusters kept apart": number[] }>;
const W = "without the way back", B = "with the way back";
const full = (k: string) => T[k]["clusters kept apart"].filter((v) => v === 4).length;
const codeBack = `import numpy as np

names = ["A", "B", "C", "D"]
def judge(there, back):
    looks_right = set(there.values()) <= {"a", "b", "c", "d"}                  # every result is a real letter of world two
    comes_back = all(back.get(there[n]) == n for n in names)
    return f"fools the detective: {looks_right},  finds its way back: {comes_back}"

good    = {"A": "a", "B": "b", "C": "c", "D": "d"}
lazy    = {"A": "a", "B": "a", "C": "a", "D": "a"}                              # everything becomes an a
swapped = {"A": "b", "B": "c", "C": "d", "D": "a"}                              # neat, but nobody meant it like that
for name, there in [("as meant", good), ("lazy", lazy), ("swapped", swapped)]:
    back = {v: k for k, v in there.items()}
    print(f"{name:9} {judge(there, back)}")`;
const outBack = `as meant  fools the detective: True,  finds its way back: True
lazy      fools the detective: True,  finds its way back: False
swapped   fools the detective: True,  finds its way back: True`;

export default function WithoutPairsPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>From horse to zebra</>}
        intro={<>There&rsquo;s no photo of a horse and next to it the same animal as a zebra. How do you learn to translate if nobody has ever translated?</>}
      />

      <div className="lesson">
        <h2>Two heaps of photos</h2>
        <p>
          You have a thousand photos of horses and a thousand of zebras. Not the same animals, not the same places. You want a network that turns a horse into a zebra. A detective for zebras is easy: it knows zebra photos. So let a forger turn horses into something that this detective takes for a zebra.
        </p>
        <p>
          The trouble: the forger may paint <em>any</em> zebra. It could throw the horse away and paint the same zebra every time. The detective would be satisfied. Nothing says that it should be the same animal in the same meadow.
        </p>

        <h2>There and back again</h2>
        <p>
          The idea of <strong>CycleGAN</strong>: train a second forger that turns zebras into horses. And demand that whoever goes there and back again arrives where they started:
        </p>
        <MathBlock>{String.raw`\text{back}\big(\text{there}(x)\big) \approx x \qquad\qquad \text{there}\big(\text{back}(y)\big) \approx y`}</MathBlock>
        <p>Whoever wants to get back must keep on the way what&rsquo;s needed for it: the pose, the meadow, the clouds. They may only change what can be undone, and that&rsquo;s the stripes.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Four heaps of points here, four there. The forger should send each heap to one of its own. <em>Without</em> the condition of coming back, will it do that?</>}
          options={["Yes, always", "Sometimes two heaps end up in the same place", "Never"]}
          nudge="Locked in. Watch the colours in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Look at all three starts without the way back. Do different colours ever land in the same circle? Then switch the way back on. Does each colour now always go to the <em>same</em> circle, whatever the start?</>}
          insight={<>Without the way back, start 2 throws the colours together two by two, and every single dot still looks right. With the way back, no two colours share a circle in any of the three starts. But in start 1, one heap is stuck between two circles, where the second world has nothing. And which colour goes where changes from start to start: the way back keeps heaps apart, it doesn&rsquo;t say which belongs to which.</>}
        >
          <TwoWorldsLab />
        </LabFrame>

        <Facts
          head={["Eight starts", "Lands in a circle of the second world", "There and back again, off by", "All four heaps kept apart"]}
          nums={[1, 2, 3]}
          rows={[["without the way back", share(T[W]["looks right"]), T[W]["comes back to within"].toFixed(2), `${full(W)} of 8 starts`], ["with the way back", share(T[B]["looks right"]), T[B]["comes back to within"].toFixed(2), `${full(B)} of 8 starts`]]}
        />
        <p>
          Over eight starts, without the way back, {share(T[W]["looks right"], 1)} of the dots look right, and yet only {full(W)} of 8 starts keep all four heaps apart. There and back again misses by {T[W]["comes back to within"].toFixed(2)}, most of the way from one heap to the next: whatever went in is lost. With the way back, the miss drops to {T[B]["comes back to within"].toFixed(3)}, and {full(B)} of 8 starts keep all four apart. The price: only {share(T[B]["looks right"])} look right, because a heap can get stuck on the way, as in start 1 of the lab. The two losses pull against each other, and in this small world the detective doesn&rsquo;t always win.
        </p>

        <h2>What the condition doesn&rsquo;t secure</h2>
        <CodeBlock setup={""} fromScratch={codeBack} />
        <CodeOutput>{outBack}</CodeOutput>
        <p>
          The lazy one is caught. But look at the last line. A translation that swaps everything neatly fools the detective <em>and</em> finds its way back. Only it isn&rsquo;t what you meant. The condition secures that nothing gets lost. It doesn&rsquo;t secure that the <strong>meaning</strong> stays the same.
        </p>
        <p>
          In practice, it still works surprisingly often, for a simple reason: networks prefer small changes. Giving a horse stripes is easier than turning it into another animal. But rely on it only where a mistake does no harm. In medicine, such networks have painted tumours in or taken them out, because in one of the two heaps there were more of them.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You want to turn summer photos into winter photos. In your winter heap, there are many skiers, in the summer heap none. What may happen?</>,
            options: ["Nothing", "Skiers turn up in your winter pictures, because the detective expects some", "The colours get wrong"],
            answer: 1,
            explain: <>The detective compares the two <em>heaps</em>. Whatever is more frequent in one of them gets painted in. So the heaps should differ only in what you want to change.</>,
          }]}
        />

        <Backlinks items={[{ label: "A reader and a writer", href: "/learn/recurrent-networks/reader-and-writer" }, { label: "Asking for something", href: `${R}/on-request` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/on-request", label: "Asking for something" }} next={{ href: "/learn/gans/blurred-to-sharp", label: "From blurred to sharp" }} />
    </article>
  );
}
