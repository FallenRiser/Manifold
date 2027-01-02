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
  title: "The handover — Manifold",
  description:
    "The one-page card that goes with the model: what it was trained on, for whom it works and for whom it doesn't, the steps before it, the threshold and who chose it, what is watched, who gets called, and when to throw it away.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const H_ = facts.hands as unknown as Record<string, { all: number; "by style": Record<string, [number, number]>; "by writer": number[] }>;
const C = facts.codes as unknown as Record<string, { "digits right": number; "codes right": number; "by certainty": [number, number, number, number | null][] }>;
const row80 = C.office["by certainty"].find((r) => r[0] === 0.8)!;
const cardRow: React.CSSProperties = { display: "grid", gridTemplateColumns: "minmax(0, 10.5em) 1fr", gap: "4px 18px", padding: "9px 0", borderTop: "1px solid color-mix(in srgb, var(--po-ink) 22%, transparent)" };

export default function HandoverPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "After the first week"]}
        title={<>The handover</>}
        intro={<>You&rsquo;re going on holiday. Somebody who has never heard of you takes over the machine. What has to be on the sheet of paper?</>}
      />

      <div className="lesson">
        <Letter act={5} page={21}>What must whoever comes after you know, so that this morning never comes back?</Letter>
        <h2>&ldquo;Input: 8 by 8&rdquo;</h2>
        <p>
          That was the note which came with the network at the beginning. Five words, all of them true, and they cost a whole day. The note didn&rsquo;t say what somebody would have to know in order <em>not</em> to repeat the mistake. Here&rsquo;s the sheet that should have been there:
        </p>

        <div style={{ background: "var(--po-paper)", color: "var(--po-ink)", borderRadius: 14, padding: "20px clamp(16px, 4vw, 30px) 24px", margin: "22px 0", boxShadow: "0 1px 0 rgba(0,0,0,.1), 0 14px 34px -22px rgba(0,0,0,.6)" }}>
          <div className="font-display" style={{ fontSize: 23, marginBottom: 10 }}>Digit reader, version 2</div>
          {([
            ["What it does", <>Reads one handwritten digit from a field and says how sure it is.</>],
            ["What it isn’t for", <>Letters, words, crossed-out digits, photos. Two digits in one field.</>],
            ["Learned from", <>1,198 digits by about nine people from the 1990s, and 100 drawings by ten writers of the simulated pen.</>],
            ["Needs before it", <><code>prepare()</code>, version 2, including the number 0.305. Never call the network without it. Three golden examples lie beside it.</>],
            ["How good", <>{share(H_.office.all)} of the digits by 60 new writers, {share(C.office["codes right"])} of the codes with six digits. All measured with a simulated pen, not yet with real letters.</>],
            ["For whom worse", <>Open 4: {share(H_.office["by style"]["4 open"][0])}. 1 with a hook: {share(H_.office["by style"]["1 with a hook"][0])}. Worst writer: {share(H_.office["by writer"][0])}.</>],
            ["When it stays silent", <>If the least certain digit is under 80%, or if something is farther than 1.71 from every known digit. Then about {share(row80[1])} of the codes go to a person, and about {share(row80[2], 1)} of all letters go astray. The threshold was chosen by the head of the sorting office, on the basis of a price of 10 to 1.</>],
            ["What’s watched", <>Every evening: size of the crop (0.60 to 0.67), share of unsure digits (under 17%), frequency of each answer.</>],
            ["If the alarm rings", <>Everything goes to people. Look at ten fields. Then call the person whose number is written here.</>],
            ["Check again", <>In six months, or if forms, scanner or region change. Withdraw it if nobody is responsible for it any more.</>],
          ] as const).map(([k, v]) => <div key={k} style={cardRow}><b style={{ fontSize: 14.5 }}>{k}</b><span style={{ fontSize: 15.5, lineHeight: 1.6 }}>{v}</span></div>)}
        </div>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Which line is most often missing in real handovers, and costs the most when it&rsquo;s missing?</>}
          options={["How good it is", "What it isn’t for, and for whom it works worse", "Which kind of network it is"]}
          nudge="Locked in. Think of what people like to write, and what they don’t."
        />

        <h2>Why these lines?</h2>
        <p>
          &ldquo;How good&rdquo; is always there. People are proud of it. But whoever takes over a machine needs the <strong>uncomfortable</strong> lines: where it fails, what it needs, when to switch it off. Notice what&rsquo;s <em>not</em> on it: that it&rsquo;s a network with 64 units. It would fit on the sheet, but nobody at the post office can do anything with it.
        </p>
        <p>
          And one line is simply honest: <em>&ldquo;measured with a simulated pen, not yet with real letters.&rdquo;</em> It would be easy to leave it out. Then somebody would find out on the first day.
        </p>

        <h2>One page, not twenty</h2>
        <p>
          The sheet gets read if it&rsquo;s short. Everything longer belongs behind it: the test sets, the program, this capstone. Write it <strong>before</strong> the handover, and give it to somebody who doesn&rsquo;t know the project. Whatever they ask is missing.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A city with another script for digits would like to use the reader. &ldquo;98% right&rdquo;, it says on the sheet. What do you answer?</>,
            options: ["Gladly, 98% is excellent", "The 98% apply to the ten digits as written here. For other shapes, it knows nothing: collect a hundred examples there first, and test", "The network has to be larger for that"],
            answer: 1,
            explain: <>A score never travels alone. It belongs to a door, to people and to a day. If one of them changes, it&rsquo;s a guess.</>,
          }]}
        />

        <Redirect>Write the sheet for one of your models. Set a clock for 20 minutes. Which line can&rsquo;t you fill in? That&rsquo;s where to start on Monday.</Redirect>
        <RuleStamp page="the-handover" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/new-forms", label: "New forms" }} next={{ href: "/learn/worked-on-my-desk-capstone/photos", label: "Near: photos of digits" }} />
    </article>
  );
}
