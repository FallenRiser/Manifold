import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SlipCostLab } from "@/components/labs/SlipCostLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Nine slips and what they cost — Manifold",
  description:
    "A correct chain of steps with a single slip built in: not cropped, swapped colours, divided twice, rows and columns exchanged. What each one costs, and why the most confident answers come from the worst slip.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.slips as unknown as Record<string, { right: number; "how sure": number }>;
const K = Object.keys(S);

export default function NineSlipsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The first day"]}
        title={<>Nine slips and what they cost</>}
        intro={<>Everything is right now. So let&rsquo;s break it again, on purpose, one slip at a time.</>}
      />

      <div className="lesson">
        <Letter act={2} page={11}>Which slip would you notice, and which one would you ship?</Letter>
        <h2>Break it on purpose</h2>
        <p>
          The chain from the field to the 64 numbers has five steps, and each one can go wrong in several ways. All nine slips here are taken from real life. None of them raises an error. How bad is each of them, <em>if everything else is right</em>?
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>With one of the nine slips, the network says it&rsquo;s 98.5% sure on average, surer than on the desk. How many does it get right then?</>}
          options={["About 90%", "About 60%", "10%, so pure guessing"]}
          nudge="Locked in. Find it in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Go through the slips and look at the grid each time. Which ones would you notice with your eyes, and which ones not? Then compare the two tiles: how often is it right, and how sure does it say it is?</>}
          insight={<>Rows and columns swapped: 10% right, 98.5% sure. That&rsquo;s because the edges on the left and right were always empty in training. The network never had a reason to set those weights sensibly. Now there&rsquo;s ink there, and large, meaningless numbers come out. A loud voice isn&rsquo;t a sign of knowledge.</>}
        >
          <SlipCostLab />
        </LabFrame>

        <h2>The list</h2>
        <Facts
          head={["Slip", "Right", "How sure", "Where it comes from"]}
          nums={[1, 2]}
          rows={K.map((k) => [k, share(S[k].right), share(S[k]["how sure"], 1), ({ "nothing wrong": "", "not cropped": "forgotten", "stretched to fill the square": "resize() without thinking about the shape", "pushed into the corner": "the box was filled from the top left", "ink as it was drawn": "never compared the heaps", "numbers divided by 16 twice": "once in training, once more in use, “to be safe”", "black and white swapped": "white paper is 255, but ink is 1 here", "rows and columns swapped": "one library says (x, y), the other (row, column)", "upside down": "y grows upwards in one program and downwards in the other", mirrored: "a front camera" } as Record<string, string>)[k]])}
        />
        <p>
          Black and white swapped gives {share(S["black and white swapped"].right)}, so <strong>worse than guessing</strong>. That&rsquo;s a valuable hint: whoever is far below chance knows something, only the wrong way round.
        </p>
        <p>
          And the only honest slip is the double division. There, the network says of its own accord that it hardly knows anything ({share(S["numbers divided by 16 twice"]["how sure"])} sure). Pale input, pale answers. With all the others, it speaks in its usual confident voice.
        </p>

        <h2>A test for each of them</h2>
        <p>
          You can&rsquo;t remember nine slips forever. So write them down as tests. Take three drawings and store them, together with the 64 numbers and the answer that must come out. Whenever somebody touches the program, the three are read again. Compare the <strong>numbers</strong>, not only the answer: the right digit can also come out by luck.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A stored drawing suddenly gives other 64 numbers after an update of the picture library, but the same digit comes out. What do you do?</>,
            options: ["Nothing, the answer is right", "Find out what has changed. The next digit may be a closer call", "Store the new numbers as the right ones"],
            answer: 1,
            explain: <>Perhaps the library now rounds differently when shrinking, and that&rsquo;s harmless. Perhaps it swaps rows and columns, and your example is a 0. The numbers tell you, the answer doesn&rsquo;t.</>,
          }]}
        />

        <Redirect>Pick three slips that could happen in your chain. Build them in on purpose and measure. Would your program have reported a single one of them?</Redirect>
        <RuleStamp page="nine-slips" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/the-pen", label: "The thickness of a pen" }} next={{ href: "/learn/worked-on-my-desk-capstone/one-function", label: "One function for both" }} />
    </article>
  );
}
