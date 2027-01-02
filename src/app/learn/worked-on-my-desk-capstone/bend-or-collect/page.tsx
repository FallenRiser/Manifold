import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Bend, or collect? — Manifold",
  description:
    "Augmentation against collecting: bending the training digits lifts the first network from 70% to 80%, a hundred labelled drawings by ten people to 96%, and doing both is worse than collecting alone. Then checked on 60 new writers.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type T = { mean: number; starts: number[] };
const Q = facts.repair as unknown as Record<string, { office: T; desk: T }>;
type H = { all: number; "by digit": number[]; "by style": Record<string, [number, number]>; "by writer": number[] };
const H_ = facts.hands as unknown as Record<"desk" | "bent" | "office", H>;

export default function BendOrCollectPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Other people’s hands"]}
        title={<>Bend, or collect?</>}
        intro={<>You can bend the old digits until they resemble new ones. Or you can go out and ask ten people. One costs nothing, the other an afternoon.</>}
      />

      <div className="lesson">
        <Letter act={3} page={14}>How do you teach the network something that isn&rsquo;t in its data?</Letter>
        <h2>Way one: bend</h2>
        <p>
          You have 1,198 digits. Turn each one a little, slant it, make it thicker or thinner, wider or narrower, and do so four times over. That makes 4,792 new ones, all of them with a label, for free. That&rsquo;s <Link href="/learn/convolutional-networks/bending" style={link}>bending the training pictures</Link>, and it&rsquo;s nearly always worth trying.
        </p>

        <h2>Way two: collect</h2>
        <p>
          Go to the post office. Ask ten people to write the digits from 0 to 9, once each. That&rsquo;s 100 drawings, an hour at most, and the labels come free of charge as well, since you&rsquo;ve told them what to write. (With me, they&rsquo;re ten other simulated writers, none of whom is in any test.)
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>From {share(Q["as it was"].office.mean)}: what brings more, 4,792 bent digits or 100 new drawings?</>}
          options={["The bent ones, there are 48 times as many", "The 100 drawings", "Both the same"]}
          nudge="Locked in. The table has both, and the two together."
        />

        <Facts
          head={["Trained on", "Right in the office", "Three starts"]}
          nums={[1, 2]}
          rows={(["as it was", "training digits bent", "bent, and 10 drawings", "bent, and 30 drawings", "bent, and 100 drawings", "not bent, and 100 drawings"] as const).map((k) => [k === "as it was" ? "the desk’s digits alone" : k, share(Q[k].office.mean), Q[k].office.starts.map((v) => share(v)).join(", ")])}
        />
        <p>
          Bending brings ten points, for no money. That&rsquo;s a lot. But 100 real drawings bring 26. And now look at the last two rows: with 100 drawings, the network <strong>without</strong> bending is better than the one with it, in all three starts.
        </p>

        <h2>Why does bending harm here?</h2>
        <p>
          Bending teaches what <em>I</em> thought of: slanted, thick, narrow. An open 4 never comes out of a closed one, however much you turn it. So it doesn&rsquo;t help with the worst styles at all: open 4s stay at {share(H_.bent["by style"]["4 open"][0])}. And 4,792 bent digits weigh a lot in training. They push the few real new ones to the edge. As long as you have no new examples, bending is excellent. As soon as you have some, try again whether you still need it.
        </p>
        <p>In other tasks, it&rsquo;s the other way round, by the way. It isn&rsquo;t a law, it&rsquo;s a measurement.</p>

        <h2>Chosen, and then checked</h2>
        <p>
          I chose the winner on the 300 drawings that we&rsquo;ve been looking at for pages. So its {share(Q["not bent, and 100 drawings"].office.mean)} might be a bit lucky. The 60 writers from the last page weren&rsquo;t involved in the choice:
        </p>
        <Facts
          head={["600 digits by 60 new writers", "Right", "Open 4", "1 with hook and foot", "The worst writer"]}
          nums={[1, 2, 3, 4]}
          rows={([["desk", "the desk’s digits alone"], ["bent", "bent"], ["office", "with 100 drawings"]] as const).map(([k, n]) => [n, share(H_[k].all), share(H_[k]["by style"]["4 open"][0]), share(H_[k]["by style"]["1 with hook and foot"][0]), share(H_[k]["by writer"][0])])}
        />
        <p>It holds: {share(H_.office.all)}. And the worst writer now gets 8 of 10 digits read, instead of 4.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You have time to label 100 examples. 10,000 unlabelled ones are lying there. Which ones do you take?</>,
            options: ["The first 100", "Those that the network is least sure about, plus some at random", "Those that it’s surest about, since they’re the clearest"],
            answer: 1,
            explain: <>Unsure ones teach most. But an open 4 may well be called a 9 with full confidence, and you&rsquo;d never find it that way. That&rsquo;s why some random ones belong with them.</>,
          }]}
        />

        <Redirect>What would be the &ldquo;hundred drawings&rdquo; of your project? Who could give them to you, and how long would it take? Compare that with the time you&rsquo;ve already spent on the model.</Redirect>
        <RuleStamp page="bend-or-collect" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/whose-hand", label: "Who writes a 4 like that?" }} next={{ href: "/learn/worked-on-my-desk-capstone/the-old-ones-too", label: "Don't forget the old ones" }} />
    </article>
  );
}
