import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { OtherMapLab } from "@/components/labs/OtherMapLab";

export const metadata = {
  title: "What a heat map can't tell you — Manifold",
  description:
    "Attention weights are easy to draw and easy to over-read. Ten networks with the same score and different maps, three reasons why a weight isn't an explanation, and what to do instead if you want to know what a model relies on.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const M = facts.maps as unknown as Record<string, { right: number[]; maps: number[][][] }>;
const one = M["1 layer"].maps.map((m) => m[0][1]), two = M["2 layers"].maps.map((m) => m[1][1]);
const SHUT = (facts.via as unknown as { "shut 2": number[][] })["shut 2"][1];

export default function HeatMapsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>What a heat map can&rsquo;t tell you</>}
        intro={<>The picture is irresistible: the model looks at &ldquo;dog&rdquo;, so &ldquo;dog&rdquo; is the reason. I trained ten networks that all get it right. One of them hardly looks at the dog at all.</>}
      />

      <div className="lesson">
        <h2>A picture that explains itself. Or does it?</h2>
        <p>
          Attention weights add up to 1 and belong to words. So they make wonderful pictures: draw the sentence, colour each word by its weight, and you seem to see what the model is thinking. Papers, talks and products are full of them.
        </p>
        <p>
          The picture is correct. It shows where a head looked. The trouble begins with the next sentence, which nearly always starts with <em>because</em>: &ldquo;because it looked at the dog, it wrote <em>runs</em>&rdquo;. That&rsquo;s a claim about causes, and the picture doesn&rsquo;t contain it.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Ten networks with two layers, all built alike, trained on the same sentences, each from another random start. All ten choose the right verb every time. How much of its last look does each one give to the subject?</>}
          options={["Nearly everything, in all ten. It’s the only word that helps", "About half, in all ten", "Anything from 14% to 78%"]}
          nudge="Locked in. Go through the ten in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the ten networks with one layer. What does the subject get? Then switch to two layers and read the second row. Stop at number 8. What does it look at? And how often is it still right if I close the subject to it?</>}
          insight={<>With one layer, all ten look at the subject, with 92% or more. With two layers, the shares go from 14% to 78%, and yet all ten are always right. Number 8 looks at the second &ldquo;the&rdquo;. If its last look can&rsquo;t see the subject at all, nothing changes: 100%. In the other nine, it costs between 1 and 31 points, but never everything.</>}
        >
          <OtherMapLab />
        </LabFrame>

        <h2>How can they be right without looking there?</h2>
        <p>
          Number 8 gives 77% of its last look to a small &ldquo;the&rdquo;, right after &ldquo;the teacher behind&rdquo;. That word says nothing about anybody. So I looked at what this &ldquo;the&rdquo; had done one layer earlier. It had given <strong>96% of its own look to the subject</strong>. The information had already moved. The last word picks it up where it is <em>now</em>, not where it came from.
        </p>
        <p>
          The heat map of the last layer shows the last stop of the journey, and nothing of the way there. With a single layer, there&rsquo;s only one stop, so the picture tells the truth: all ten networks look at the subject. Every model you&rsquo;ll meet outside a textbook has many layers.
        </p>
        <Facts
          head={["", "One layer", "Two layers, last look"]}
          nums={[1, 2]}
          rows={[
            ["always right", `${M["1 layer"].right.filter((v) => v === 1).length} of 10`, `${M["2 layers"].right.filter((v) => v === 1).length} of 10`],
            ["the subject gets", `${share(Math.min(...one))} to ${share(Math.max(...one))}`, `${share(Math.min(...two))} to ${share(Math.max(...two))}`],
            ["still right if the last look can’t see the subject", "–", `${share(Math.min(...SHUT))} to ${share(Math.max(...SHUT))}`],
          ]}
        />

        <h2>Three reasons to be careful</h2>
        <ol>
          <li>
            <strong>Words have already been mixed.</strong> That&rsquo;s what you&rsquo;ve just seen. After the first layer, the vector at &ldquo;the&rdquo; is no longer just &ldquo;the&rdquo;. It carries a bit of everything that &ldquo;the&rdquo; looked at. A look at that place in layer 2 may really be a look at the dog.
          </li>
          <li>
            <strong>A weight isn&rsquo;t an effect.</strong> The head gives 90% to a word whose value is nearly zero? Then nearly nothing arrives. And what arrives may be ignored by everything that comes later.
          </li>
          <li>
            <strong>There&rsquo;s a way round.</strong> Next to every head there are other heads, and the <Link href={`${R}/skips-and-norms`} style={link}>skip connection</Link>. The information may take another road that the picture doesn&rsquo;t show.
          </li>
        </ol>

        <h2>What to do instead</h2>
        <Facts
          head={["You want to know", "Do this"]}
          rows={[
            ["Does the answer depend on this word?", "Change the word, or close it, and look at the answer. That’s what I did with the subject. It’s a test of cause and effect, and it needs no picture"],
            ["Is this head needed?", <>Switch it off and measure on many sentences, as in the <Link key="a" href={`${R}/several-heads`} style={link}>last lab</Link></>],
            ["Where did a head look?", "Now the heat map is the right tool. Show several heads and several sentences, not the one that looks best"],
            ["Can I promise a customer why the model decided?", "Not with this. Nor with most other methods"],
          ]}
        />
        <p>
          Heat maps are good for <em>finding mistakes</em>. If a translator looks at the wrong word, or if a model stares at the full stop in every sentence, you want to see that. They give you ideas. Then you test the ideas.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>A model that reads medical reports puts 80% of its attention on &ldquo;no&rdquo; in &ldquo;no sign of a fracture&rdquo; and says &ldquo;healthy&rdquo;. How do you test whether it really uses the &ldquo;no&rdquo;?</>,
              options: ["Look at more heat maps", "Remove the “no” from many reports and see whether the answer changes", "Ask a larger model"],
              answer: 1,
              explain: <>If the answer stays &ldquo;healthy&rdquo; for &ldquo;sign of a fracture&rdquo;, it never used the word, whatever the picture said.</>,
            },
            {
              q: <>Two heads look at exactly the same words with the same weights. Do they do the same?</>,
              options: ["Yes", "No, they may take different things from these words", "Only in the first layer"],
              answer: 1,
              explain: <>Where a head looks is decided by queries and keys. <em>What</em> it takes home is decided by its values, and they don&rsquo;t appear in the picture at all.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "Several heads", href: `${R}/several-heads` }, { label: "Feature importance and its traps", href: "/learn/random-forests" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/heads-by-hand", label: "Several heads by hand" }} next={{ href: "/learn/attention-and-transformers/no-order", label: "Attention can’t see order" }} />
    </article>
  );
}
